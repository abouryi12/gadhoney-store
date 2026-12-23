import React, { useContext, useEffect, useRef, useState } from "react";
import { LanguageContext } from "../components/LanguageContext";
import { trackStoreOrder, TrackedOrder } from "../api/storeApi";

const STATUS_STEPS = ["طلب جديد", "تم التأكيد", "تم الشحن", "تم التسليم"];
const STATUS_EN: Record<string, string> = {
  "طلب جديد": "Order received",
  "تم التأكيد": "Confirmed",
  "تم الشحن": "Shipped",
  "تم التسليم": "Delivered",
  "مرتجع": "Returned",
  "ملغي": "Cancelled",
};

const TrackOrder = () => {
  const { language } = useContext(LanguageContext) as { language: string };
  const isAr = language === "ar";
  const [orderNumber, setOrderNumber] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const search = async (rawOrderNumber: string, rawWhatsapp: string) => {
    if (loading) return;
    setError("");
    setOrder(null);
    setLoading(true);
    const cleanOrderNumber = rawOrderNumber.trim().toUpperCase();
    const cleanWhatsapp = rawWhatsapp.replace(/[^0-9]/g, "");
    const result = await trackStoreOrder({
      orderNumber: cleanOrderNumber,
      whatsapp: cleanWhatsapp,
    });
    setLoading(false);
    if (!result.ok || !result.order) {
      setError(
        result.error?.includes("Too many")
          ? isAr
            ? "محاولات كتير في وقت قصير، استنى شوية وجرّب تاني."
            : "Too many attempts. Please wait a little and try again."
          : isAr
            ? "مش لاقيين طلب بالبيانات دي. اتأكد من رقم الطلب ورقم الواتساب اللي طلبت بيه."
            : "We could not find an order with these details. Check the order number and the WhatsApp number you ordered with."
      );
      return;
    }
    setOrder(result.order);
    try {
      localStorage.setItem(
        "gadHoneyTrackOrder",
        JSON.stringify({
          orderNumber: cleanOrderNumber,
          whatsapp: cleanWhatsapp,
          savedAt: Date.now(),
        })
      );
    } catch {
      // Remembering the order is optional.
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void search(orderNumber, whatsapp);
  };

  const autoSearchedRef = useRef(false);
  useEffect(() => {
    if (autoSearchedRef.current) return;
    autoSearchedRef.current = true;
    try {
      const raw = localStorage.getItem("gadHoneyTrackOrder");
      if (!raw) return;
      const saved = JSON.parse(raw);
      const ageMs = Date.now() - Number(saved.savedAt || 0);
      if (!saved.orderNumber || !saved.whatsapp || ageMs > 30 * 24 * 60 * 60 * 1000) {
        localStorage.removeItem("gadHoneyTrackOrder");
        return;
      }
      setOrderNumber(String(saved.orderNumber));
      setWhatsapp(String(saved.whatsapp));
      void search(String(saved.orderNumber), String(saved.whatsapp));
    } catch {
      // Saved tracking details are optional.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearSavedOrder = () => {
    try {
      localStorage.removeItem("gadHoneyTrackOrder");
    } catch {
      // Storage may be unavailable.
    }
    setOrderNumber("");
    setWhatsapp("");
    setOrder(null);
    setError("");
  };

  const currentStep = order ? STATUS_STEPS.indexOf(order.status) : -1;
  const isClosed = order?.status === "ملغي" || order?.status === "مرتجع";

  return (
    <div className="page-shell py-5 sm:py-20">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8A317]/50 bg-[#FFFDF7] p-4 shadow-sm sm:rounded-3xl sm:border-2 sm:p-10">
        <h1 className="section-heading mb-2 text-center text-[22px] sm:text-start sm:text-3xl">
          {isAr ? "تتبع طلبك" : "Track your order"}
        </h1>
        <p className="mb-5 text-center text-sm font-medium text-[#6B1B2A]/90 sm:text-start">
          {isAr
            ? "اكتب رقم الطلب ورقم الواتساب اللي طلبت بيه عشان تشوف حالة طلبك."
            : "Enter your order number and the WhatsApp number you ordered with to see its status."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            placeholder={isAr ? "رقم الطلب، مثال GH-26-XXXX" : "Order number, e.g. GH-26-XXXX"}
            dir="ltr"
            required
            className="w-full rounded-xl border border-[#E8A317]/60 bg-white px-4 py-3 text-sm font-bold text-[#1F4D2B] outline-none focus:border-[#1F4D2B]"
          />
          <input
            value={whatsapp}
            onChange={(event) =>
              setWhatsapp(event.target.value.replace(/[^0-9]/g, "").slice(0, 13))
            }
            placeholder={isAr ? "رقم الواتساب اللي طلبت بيه" : "WhatsApp number you ordered with"}
            inputMode="tel"
            dir="ltr"
            required
            className="w-full rounded-xl border border-[#E8A317]/60 bg-white px-4 py-3 text-sm font-bold text-[#1F4D2B] outline-none focus:border-[#1F4D2B]"
          />
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center text-sm disabled:opacity-60">
            {loading
              ? isAr
                ? "جاري البحث..."
                : "Searching..."
              : isAr
                ? "تتبع الطلب"
                : "Track order"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl border border-[#6B1B2A]/30 bg-[#FBF1D9] px-4 py-3 text-sm font-bold text-[#6B1B2A]">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-[#1F4D2B]">
                {isAr ? "رقم الطلب:" : "Order:"}{" "}
                <span dir="ltr" className="text-[#6B1B2A]">{order.orderNumber}</span>
              </span>
              <span className="rounded-full bg-[#1F4D2B] px-3 py-1 text-xs font-bold text-[#FBF1D9]">
                {isAr ? order.status : STATUS_EN[order.status] || order.status}
              </span>
            </div>

            {!isClosed && (
              <ol className="grid w-full grid-cols-4 py-1">
                {STATUS_STEPS.map((step, index) => {
                  const done = index <= currentStep;
                  return (
                    <li key={step} className="relative flex flex-col items-center text-center">
                      {index > 0 && (
                        <span className={`absolute top-4 h-0.5 w-full ${index <= currentStep ? "bg-[#1F4D2B]" : "bg-[#E8A317]/40"}`} style={{ insetInlineStart: "-50%" }} />
                      )}
                      <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${done ? "border-[#1F4D2B] bg-[#1F4D2B] text-[#FBF1D9]" : "border-[#E8A317]/60 bg-white text-[#6B1B2A]"}`}>
                        {done ? "✓" : index + 1}
                      </span>
                      <span className={`mt-2 px-1 text-xs font-bold leading-tight ${done ? "text-[#1F4D2B]" : "text-[#6B1B2A]/70"}`}>
                        {isAr ? step : STATUS_EN[step]}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="space-y-2 rounded-2xl border border-[#E8A317]/45 bg-[#FBF1D9] p-4 text-sm text-[#1F4D2B]">
              {order.items.map((item, index) => (
                <div key={`${item.name}-${index}`} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 font-medium">{item.name} × {item.quantity}</span>
                  <span className="shrink-0 font-bold text-[#6B1B2A]">
                    {item.priceEgp * item.quantity} {isAr ? "ج.م" : "EGP"}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E8A317]/35 pt-2">
                <span className="font-bold">{isAr ? "الشحن:" : "Shipping:"}</span>
                <span className="font-bold text-[#6B1B2A]">
                  {order.shippingFeeEgp === 0 ? (isAr ? "مجاني" : "Free") : `${order.shippingFeeEgp} ${isAr ? "ج.م" : "EGP"}`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold">{isAr ? "الإجمالي عند الاستلام:" : "Total due on delivery:"}</span>
                <span className="font-display text-lg font-extrabold text-[#5A1622]">
                  {order.totalEgp} {isAr ? "ج.م" : "EGP"}
                </span>
              </div>
              {order.governorate && (
                <div className="flex justify-between">
                  <span className="font-bold">{isAr ? "المحافظة:" : "Governorate:"}</span>
                  <span className="font-medium">{order.governorate}</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={clearSavedOrder}
              className="text-xs font-bold text-[#6B1B2A] underline underline-offset-4"
            >
              {isAr ? "تتبع طلب تاني" : "Track a different order"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
