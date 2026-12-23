const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

function isLocalHostname(hostname: string): boolean {
  return LOCAL_HOSTNAMES.has(hostname.toLowerCase());
}

function validatedConfiguredApiBase(configured: string): string | null {
  const value = configured.trim().replace(/\/+$/, "");
  if (!value || value.includes("\\")) return null;

  // Same-origin relative API paths are allowed, but protocol-relative URLs are not.
  if (value.startsWith("/") && !value.startsWith("//")) {
    return /^\/[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/.test(value) ? value : null;
  }

  try {
    const url = new URL(value);
    if (url.username || url.password || url.search || url.hash) return null;
    const isHttps = url.protocol === "https:";
    const isLocalDevHttp =
      import.meta.env.DEV && url.protocol === "http:" && isLocalHostname(url.hostname);
    if (!isHttps && !isLocalDevHttp) return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}

function resolveStoreApiBase(): string {
  const configured = import.meta.env.VITE_API_BASE?.trim();
  if (configured) {
    const validated = validatedConfiguredApiBase(configured);
    if (validated) return validated;
    console.error(
      "Ignoring invalid VITE_API_BASE: use a same-origin path or an HTTPS URL."
    );
  }
  if (
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    isLocalHostname(window.location.hostname)
  ) {
    return `http://${window.location.hostname}:4000/api`;
  }
  return "/api";
}

export const STORE_API_BASE = resolveStoreApiBase();
export const STORE_API_ORIGIN = (() => {
  try {
    return new URL(STORE_API_BASE).origin;
  } catch {
    return "";
  }
})();

const SAFE_IMAGE_EXTENSIONS = /\.(?:png|jpe?g|webp|gif|avif|svg)$/i;

export function resolveProductImageUrl(image?: string): string {
  const value = String(image || "").trim();
  if (!value || value.length > 500 || value.includes("\\")) return "";

  if (/^\/uploads\/[A-Za-z0-9._-]+$/.test(value)) {
    return `${STORE_API_ORIGIN}${value}`;
  }

  // Accept an already-resolved upload URL only from the configured API origin.
  if (STORE_API_ORIGIN && value.startsWith(`${STORE_API_ORIGIN}/uploads/`)) {
    const uploadPath = value.slice(STORE_API_ORIGIN.length);
    return /^\/uploads\/[A-Za-z0-9._-]+$/.test(uploadPath) ? value : "";
  }

  // Local public assets only. External, data:, blob:, javascript: and
  // protocol-relative image URLs are intentionally rejected.
  const localPath = value.startsWith("/") ? value : `/${value}`;
  if (
    localPath.startsWith("//") ||
    localPath.includes("..") ||
    /[?#:]/.test(localPath) ||
    !/^\/[A-Za-z0-9._/-]+$/.test(localPath) ||
    !SAFE_IMAGE_EXTENSIONS.test(localPath)
  ) {
    return "";
  }
  return localPath;
}

const FACEBOOK_HOSTNAMES = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "m.me",
]);

export function resolveFacebookUrl(value?: string): string {
  try {
    const url = new URL(String(value || "").trim());
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      (url.port && url.port !== "443") ||
      !FACEBOOK_HOSTNAMES.has(url.hostname.toLowerCase())
    ) {
      return "";
    }
    return url.toString();
  } catch {
    return "";
  }
}

export interface ApiProduct {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descAr: string;
  descEn: string;
  priceEgp: number;
  stock: number;
  maxStock: number;
  badgeAr: string;
  badgeEn: string;
  image: string;
  images?: string[];
  categories: ("daily" | "immunity" | "gifts" | "raw")[];
  highlightsAr?: string[];
  highlightsEn?: string[];
  active?: boolean;
}

export interface StoreOrderSubmitResult {
  ok: boolean;
  order?: {
    id: string;
    orderNumber: string;
    status: string;
    totalEgp: number;
    createdAt: string;
    duplicate?: boolean;
  };
  error?: string;
}

// Keep only a very short in-memory cache so moving between pages does not
// refetch the catalog repeatedly, while a product newly added in Admin still
// appears after a normal page refresh instead of being hidden for minutes.
const PRODUCTS_CACHE_TTL_MS = 30 * 1000;
let cachedProducts: ApiProduct[] | null = null;
let cachedProductsAt = 0;
let productsRequest: Promise<ApiProduct[] | null> | null = null;

try {
  // Clear the previous five-minute session cache from older local builds.
  sessionStorage.removeItem("gadHoneyProductsCacheV1");
} catch {
  // Storage can be unavailable; the network result still works.
}

export async function fetchStoreProducts(): Promise<ApiProduct[] | null> {
  if (
    cachedProducts &&
    Date.now() - cachedProductsAt <= PRODUCTS_CACHE_TTL_MS
  ) {
    return cachedProducts;
  }
  if (productsRequest) return productsRequest;

  productsRequest = (async () => {
    try {
      const res = await fetch(`${STORE_API_BASE}/products`, {
        cache: "no-store",
      });
      if (!res.ok) return cachedProducts;
      const list: ApiProduct[] = await res.json();
      if (!Array.isArray(list)) return cachedProducts;
      cachedProducts = list;
      cachedProductsAt = Date.now();
      return list;
    } catch {
      return cachedProducts;
    } finally {
      productsRequest = null;
    }
  })();

  return productsRequest;
}

export interface PublicReviewItem {
  feedbackId: string;
  rating: number;
  category: string;
  comment: string;
  displayName: string;
  profileImage: string;
  createdAt: string;
}

export async function fetchPublicReviews(): Promise<PublicReviewItem[]> {
  try {
    const res = await fetch(`${STORE_API_BASE}/feedback/public`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    const rawList = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.reviews)
        ? data.reviews
        : [];
    return rawList.map((it: { id?: string; feedbackId?: string; rating: number; category: string; comment: string; displayName?: string; profileImage?: string; createdAt: string }) => ({
      feedbackId: String(it.feedbackId || it.id || ""),
      rating: Number(it.rating || 5),
      category: String(it.category || ""),
      comment: String(it.comment || ""),
      displayName: String(it.displayName || ""),
      profileImage: resolveProductImageUrl(String(it.profileImage || "")),
      createdAt: String(it.createdAt || ""),
    }));
  } catch {
    return [];
  }
}

export interface StoreContactSettings {
  whatsappNumber: string;
  facebookUrl: string;
  shippingFeeEgp: number | null;
}

export const DEFAULT_CONTACT_SETTINGS: StoreContactSettings = {
  whatsappNumber: "",
  facebookUrl: "https://www.facebook.com/share/1A68JDmeHz/",
  shippingFeeEgp: null,
};

export async function fetchStoreSettings(): Promise<StoreContactSettings> {
  try {
    const res = await fetch(`${STORE_API_BASE}/settings`, {
      cache: "no-store",
    });
    if (!res.ok) return { ...DEFAULT_CONTACT_SETTINGS };
    const data = await res.json();
    const rawShippingFee = Number(data?.shippingFeeEgp ?? 0);
    return {
      whatsappNumber: String(data?.whatsappNumber || "").trim(),
      facebookUrl:
        resolveFacebookUrl(String(data?.facebookUrl || "")) ||
        DEFAULT_CONTACT_SETTINGS.facebookUrl,
      shippingFeeEgp:
        Number.isFinite(rawShippingFee) && rawShippingFee >= 0
          ? rawShippingFee
          : null,
    };
  } catch {
    return { ...DEFAULT_CONTACT_SETTINGS };
  }
}

/** Submits a COD order and confirms backend persistence before returning ok: true. */
export async function submitStoreOrder(payload: {
  orderNumber: string;
  idempotencyKey: string;
  sessionId?: string;
  fullName: string;
  whatsapp: string;
  altPhone: string;
  governorate: string;
  address: string;
  totalAmount: number;
  products: { id: string; name: string; quantity: number; price: number }[];
}): Promise<StoreOrderSubmitResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`${STORE_API_BASE}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        orderNumber: payload.orderNumber,
        idempotencyKey: payload.idempotencyKey,
        sessionId: payload.sessionId,
        fullName: payload.fullName,
        whatsapp: payload.whatsapp,
        altPhone: payload.altPhone,
        governorate: payload.governorate,
        address: payload.address,
        totalEgp: Math.round(payload.totalAmount / 100),
        items: payload.products.map((p) => ({
          id: p.id,
          name: p.name,
          quantity: p.quantity,
          priceEgp: Math.round(p.price / 100),
        })),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.orderNumber) {
      return {
        ok: false,
        error: data?.error || `HTTP ${res.status}`,
      };
    }

    return { ok: true, order: data };
  } catch (err) {
    const isAbort = (err as Error)?.name === "AbortError";
    return {
      ok: false,
      error: isAbort ? "Request timed out" : "Network error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export interface TrackedOrder {
  orderNumber: string;
  status: string;
  statusHistory: { status: string; timestamp: string }[];
  items: { name: string; quantity: number; priceEgp: number }[];
  subtotalEgp: number;
  shippingFeeEgp: number;
  totalEgp: number;
  governorate: string;
  createdAt: string;
}

export async function trackStoreOrder(payload: {
  orderNumber: string;
  whatsapp: string;
}): Promise<{ ok: boolean; order?: TrackedOrder; error?: string }> {
  try {
    const res = await fetch(`${STORE_API_BASE}/orders/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.orderNumber) {
      return { ok: false, error: data?.error || `HTTP ${res.status}` };
    }
    return { ok: true, order: data as TrackedOrder };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

export function sendAnalyticsBatch(
  events: Record<string, unknown>[],
  useBeacon = false
): void {
  if (events.length === 0) return;
  const url = `${STORE_API_BASE}/analytics/events`;
  const body = JSON.stringify({ events });

  try {
    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      // text/plain avoids CORS preflight on page unload while server.mjs parses JSON body
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon(url, blob)) return;
    }

    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

export async function submitCustomerFeedback(payload: {
  rating: number;
  category: string;
  comment: string;
  sessionId?: string;
  pagePath: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${STORE_API_BASE}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, error: data?.error || "Failed to submit feedback" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error" };
  }
}
