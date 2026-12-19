function resolveStoreApiBase(): string {
  const configured = import.meta.env.VITE_API_BASE?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (import.meta.env.DEV && typeof window !== "undefined") {
    return `http://${window.location.hostname}:4000/api`;
  }
  return "/api";
}

export const STORE_API_BASE = resolveStoreApiBase();
export const STORE_API_ORIGIN = STORE_API_BASE.replace(/\/api\/?$/, "");

export function resolveProductImageUrl(image?: string): string {
  if (!image) return "";
  if (
    image.startsWith("data:") ||
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }
  if (image.startsWith("/uploads/")) {
    return `${STORE_API_ORIGIN}${image}`;
  }
  return image.startsWith("/") ? image : `/${image}`;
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

export async function fetchStoreProducts(): Promise<ApiProduct[] | null> {
  try {
    const res = await fetch(`${STORE_API_BASE}/products`, { cache: "no-store" });
    if (!res.ok) return null;
    const list: ApiProduct[] = await res.json();
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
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
      profileImage: String(it.profileImage || ""),
      createdAt: String(it.createdAt || ""),
    }));
  } catch {
    return [];
  }
}

export interface StoreContactSettings {
  whatsappNumber: string;
  facebookUrl: string;
}

export const DEFAULT_CONTACT_SETTINGS: StoreContactSettings = {
  whatsappNumber: "",
  facebookUrl: "https://www.facebook.com/share/1A68JDmeHz/",
};

export async function fetchStoreSettings(): Promise<StoreContactSettings> {
  try {
    const res = await fetch(`${STORE_API_BASE}/settings`, {
      cache: "no-store",
    });
    if (!res.ok) return { ...DEFAULT_CONTACT_SETTINGS };
    const data = await res.json();
    return {
      whatsappNumber: String(data?.whatsappNumber || "").trim(),
      facebookUrl:
        String(data?.facebookUrl || "").trim() ||
        DEFAULT_CONTACT_SETTINGS.facebookUrl,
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
