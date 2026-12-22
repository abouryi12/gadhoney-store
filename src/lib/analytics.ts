import { sendAnalyticsBatch } from "../api/storeApi";

export type AnalyticsEventName =
  | "page_view"
  | "product_view"
  | "search_performed"
  | "benefit_tab_selected"
  | "add_to_cart"
  | "remove_from_cart"
  | "cart_viewed"
  | "checkout_started"
  | "checkout_validation_failed"
  | "checkout_abandoned"
  | "order_submitted"
  | "feedback_submitted";

export interface TrackEventPayload {
  eventName: AnalyticsEventName;
  path?: string;
  productId?: string;
  productCategory?: string;
  metadata?: Record<string, string | number | boolean | string[] | null | undefined>;
}

const SESSION_KEY = "gadHoneySessionId";
const VISITOR_KEY = "gadHoneyVisitorId";

let eventQueue: Record<string, unknown>[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let lifecycleBound = false;
let clarityLoaded = false;

function randomId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Anonymous random per-tab/visit session ID stored in sessionStorage. */
export function getSessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing = randomId("ses");
      sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return randomId("ses");
  }
}

export function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem("cookieConsent") === "true";
  } catch {
    return false;
  }
}

/** Only returns a persistent anonymous visitor ID if cookie consent was explicitly granted. */
function getConsentAwareVisitorId(): string | undefined {
  try {
    if (!hasAnalyticsConsent()) {
      localStorage.removeItem(VISITOR_KEY);
      return undefined;
    }
    let vid = localStorage.getItem(VISITOR_KEY);
    if (!vid) {
      vid = randomId("vis");
      localStorage.setItem(VISITOR_KEY, vid);
    }
    return vid;
  } catch {
    return undefined;
  }
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function getLocale(): "ar" | "en" {
  if (typeof document !== "undefined" && document.documentElement.lang === "en") {
    return "en";
  }
  return "ar";
}

const FORBIDDEN_METADATA_KEYS = new Set([
  "query",
  "search",
  "searchterm",
  "term",
  "name",
  "fullname",
  "phone",
  "phonenumber",
  "whatsapp",
  "whatsappnumber",
  "email",
  "emailaddress",
  "address",
  "token",
  "accesstoken",
  "password",
  "secret",
]);

function sanitizeMetadata(
  metadata: TrackEventPayload["metadata"]
): Record<string, string | number | boolean | string[]> | undefined {
  if (!metadata) return undefined;
  const clean: Record<string, string | number | boolean | string[]> = {};
  for (const [key, value] of Object.entries(metadata).slice(0, 20)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (FORBIDDEN_METADATA_KEYS.has(normalizedKey) || value == null) continue;
    if (typeof value === "string") clean[key] = value.slice(0, 100);
    else if (typeof value === "number" && Number.isFinite(value)) clean[key] = value;
    else if (typeof value === "boolean") clean[key] = value;
    else if (Array.isArray(value)) {
      clean[key] = value
        .filter((item): item is string => typeof item === "string")
        .slice(0, 10)
        .map((item) => item.slice(0, 100));
    }
  }
  return Object.keys(clean).length ? clean : undefined;
}

function sanitizePath(path: string): string {
  const pathname = path.split(/[?#]/, 1)[0] || "/";
  return pathname.startsWith("/") ? pathname.slice(0, 200) : "/";
}

function referrerOrigin(): string | undefined {
  if (typeof document === "undefined" || !document.referrer) return undefined;
  try {
    return new URL(document.referrer).origin;
  } catch {
    return undefined;
  }
}

export function flushAnalyticsQueue(useBeacon = false): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (eventQueue.length === 0) return;
  if (!hasAnalyticsConsent()) {
    eventQueue = [];
    return;
  }
  const batch = eventQueue.splice(0, 50);
  sendAnalyticsBatch(batch, useBeacon);
}

function bindLifecycleOnce(): void {
  if (lifecycleBound || typeof window === "undefined") return;
  lifecycleBound = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushAnalyticsQueue(true);
    }
  });
  window.addEventListener("pagehide", () => {
    flushAnalyticsQueue(true);
  });
}

/** Queue a non-PII first-party analytics event (never blocks shopping or checkout). */
export function trackEvent(
  payload: TrackEventPayload,
  options: { immediate?: boolean; useBeacon?: boolean } = {}
): void {
  try {
    if (!hasAnalyticsConsent()) {
      eventQueue = [];
      return;
    }
    bindLifecycleOnce();
    const path =
      payload.path ||
      (typeof window !== "undefined" ? window.location.pathname || "/" : "/");

    const eventRecord = {
      eventId: randomId("evt"),
      eventName: payload.eventName,
      sessionId: getSessionId(),
      visitorId: getConsentAwareVisitorId(),
      timestamp: new Date().toISOString(),
      path: sanitizePath(path),
      referrer: referrerOrigin(),
      deviceType: getDeviceType(),
      locale: getLocale(),
      productId: payload.productId,
      productCategory: payload.productCategory,
      metadata: sanitizeMetadata(payload.metadata),
    };

    if (options.useBeacon) {
      sendAnalyticsBatch([eventRecord], true);
      return;
    }

    eventQueue.push(eventRecord);
    if (options.immediate || eventQueue.length >= 8) {
      flushAnalyticsQueue(false);
    } else if (!flushTimer) {
      flushTimer = setTimeout(() => flushAnalyticsQueue(false), 2500);
    }
  } catch {
    // Analytics must never interrupt storefront usage
  }
}

/** Optional Stage-2 Microsoft Clarity loader: strictly gated behind consent and VITE_CLARITY_ID. */
export function initClarityIfConsented(cookieConsent: string): void {
  const clarityId = import.meta.env.VITE_CLARITY_ID?.trim();
  if (!clarityId || cookieConsent !== "true" || clarityLoaded || typeof document === "undefined") {
    return;
  }
  clarityLoaded = true;
  const win = window as unknown as Record<string, unknown>;
  if (typeof win.clarity === "function") return;

  const clarityStub = function (...args: unknown[]) {
    ((clarityStub as unknown as { q: unknown[][] }).q =
      (clarityStub as unknown as { q: unknown[][] }).q || []).push(args);
  };
  win.clarity = clarityStub;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
  const firstScript = document.getElementsByTagName("script")[0];
  firstScript?.parentNode?.insertBefore(script, firstScript);
}
