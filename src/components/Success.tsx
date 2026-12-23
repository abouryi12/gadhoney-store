import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LanguageContext } from "./LanguageContext";
import { CartContext } from "./CartContext";
import { fetchStoreSettings } from "../api/storeApi";

const Success = () => {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const isAr = language === "ar";
  const { dispatch } = useContext(CartContext);
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchStoreSettings().then((settings) => {
      if (mounted) setWhatsappNumber(settings.whatsappNumber || "");
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    // Clear only after /success has mounted. Clearing in Checkout makes
    // PrivateRoute redirect the empty-cart checkout page home.
    dispatch({ type: "CLEAR" });
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    confirmationHeadingRef.current?.focus();
  }, [dispatch]);

  const lastOrder = useMemo(() => {
    try {
      // Remove legacy PII-bearing confirmation data from older builds.
      localStorage.removeItem("lastOrder");
      localStorage.removeItem("userHasPurchased");
      const raw = sessionStorage.getItem("gadHoneyLastOrder");
      const parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || Number(parsed.expiresAt) <= Date.now()) {
        sessionStorage.removeItem("gadHoneyLastOrder");
        return null;
      }
      return {
        orderNumber: String(parsed.orderNumber || "").slice(0, 64),
        totalAmount: Number.isFinite(Number(parsed.totalAmount))
          ? Number(parsed.totalAmount)
          : 0,
        shippingFeeEgp: Number.isFinite(Number(parsed.shippingFeeEgp))
          ? Number(parsed.shippingFeeEgp)
          : null,
        customerName: String(parsed.customerName || "").slice(0, 120),
        governorate: String(parsed.governorate || "").slice(0, 80),
        address: String(parsed.address || "").slice(0, 300),
        items: Array.isArray(parsed.items)
          ? parsed.items.slice(0, 50).map((item: any) => ({
              name: String(item?.name || "").slice(0, 160),
              quantity: Number(item?.quantity) || 1,
              lineTotalEgp: Number(item?.lineTotalEgp) || 0,
            }))
          : [],
      };
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.removeItem("gadHoneyLastOrder");
      } catch {
        // Storage may be unavailable.
      }
    }, 15 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="page-shell py-8 sm:py-24" data-clarity-mask="true">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8A317]/60 bg-[#FFFDF7] p-5 text-center shadow-sm sm:rounded-3xl sm:border-2 sm:p-10">
        <div className="w-16 h-16 rounded-full bg-[#1F4D2B] text-[#E8A317] flex items-center justify-center mx-auto mb-5 text-2xl">
          <i className="fas fa-check"></i>
        </div>

        <h1 ref={confirmationHeadingRef} tabIndex={-1} className="section-heading text-3xl mb-3 focus:outline-none">
          {isAr ? "تم تأكيد طلبك بنجاح!" : "Order Confirmed Successfully!"}
        </h1>

        <p className="text-[#6B1B2A]/90 leading-relaxed mb-6">
          {isAr
            ? "شكراً لطلبك من عسل جاد (Gad Honey)! سيتم التواصل معك قريباً عبر الواتساب لتأكيد موعد التوصيل — الدفع نقداً عند الاستلام."
            : "Thank you for ordering from Gad Honey! We will contact you shortly via WhatsApp to confirm delivery — payment is Cash on Delivery."}
        </p>

        {lastOrder && (
          <div className="mb-6 space-y-2 rounded-2xl border border-[#E8A317]/45 bg-[#FBF1D9] p-4 text-start text-sm text-[#1F4D2B] sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold">
                {isAr ? "رقم الطلب:" : "Order Number:"}
              </span>
              <span className="flex items-center gap-2">
                <span className="font-bold text-[#6B1B2A]" dir="ltr">
                  {lastOrder.orderNumber}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        lastOrder.orderNumber
                      );
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2000);
                    } catch {
                      // Copying is optional.
                    }
                  }}
                  className="rounded-md border border-[#E8A317]/60 px-2 py-0.5 text-[11px] font-bold text-[#1F4D2B] hover:bg-[#FFFDF7]"
                >
                  {copied
                    ? isAr
                      ? "اتنسخ ✓"
                      : "Copied ✓"
                    : isAr
                      ? "نسخ"
                      : "Copy"}
                </button>
              </span>
            </div>
            <p className="rounded-lg bg-[#FFFDF7] px-3 py-2 text-xs font-bold leading-relaxed text-[#6B1B2A]">
              {isAr
                ? "انسخ رقم الطلب واحتفظ بيه، هتحتاجه عشان تتابع حالة طلبك من صفحة «تتبع طلبك»."
                : "Copy and keep your order number — you will need it to track your order from the Track Order page."}
            </p>
            {lastOrder.items.length > 0 && (
              <div className="space-y-1.5 border-t border-[#E8A317]/35 pt-2.5">
                {lastOrder.items.map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="min-w-0 font-medium">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-bold text-[#6B1B2A]">
                      {item.lineTotalEgp} {isAr ? "ج.م" : "EGP"}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {lastOrder.shippingFeeEgp !== null && (
              <div className="flex justify-between border-t border-[#E8A317]/35 pt-2.5">
                <span className="font-bold">
                  {isAr ? "الشحن:" : "Shipping:"}
                </span>
                <span className="font-bold text-[#6B1B2A]">
                  {lastOrder.shippingFeeEgp === 0
                    ? isAr
                      ? "مجاني"
                      : "Free"
                    : `${lastOrder.shippingFeeEgp} ${isAr ? "ج.م" : "EGP"}`}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="font-bold">
                {isAr ? "طريقة الدفع:" : "Payment:"}
              </span>
              <span className="font-bold">
                {isAr ? "الدفع عند الاستلام" : "Cash on Delivery"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E8A317]/35 pt-2.5">
              <span className="font-bold">
                {isAr ? "الإجمالي عند الاستلام:" : "Total due on delivery:"}
              </span>
              <span className="font-display text-lg font-extrabold text-[#5A1622]">
                {Math.round((lastOrder.totalAmount || 0) / 100)}{" "}
                {isAr ? "ج.م" : "EGP"}
              </span>
            </div>
            {(lastOrder.customerName || lastOrder.address) && (
              <div className="border-t border-[#E8A317]/35 pt-2.5 leading-relaxed">
                <span className="font-bold">
                  {isAr ? "التوصيل إلى: " : "Deliver to: "}
                </span>
                <span>
                  {[lastOrder.customerName, lastOrder.governorate, lastOrder.address]
                    .filter(Boolean)
                    .join(" — ")}
                </span>
              </div>
            )}
          </div>
        )}

        {lastOrder && whatsappNumber.replace(/[^\d]/g, "") && (
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
              isAr
                ? `أهلاً عسل جاد، أنا عملت طلب رقم ${lastOrder.orderNumber} وعايز أتابع/أعدّل حاجة فيه.`
                : `Hello Gad Honey, I placed order ${lastOrder.orderNumber} and would like to follow up or change something.`
            )}`}
            target="_blank"
            rel="noreferrer noopener"
            className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F4D2B] px-5 py-3 text-sm font-bold text-[#FBF1D9] transition-colors hover:bg-[#6B1B2A] sm:w-auto"
          >
            <i className="fab fa-whatsapp text-base" aria-hidden="true" />
            <span>
              {isAr
                ? "كلّمنا واتساب عن طلبك"
                : "Message us on WhatsApp about your order"}
            </span>
          </a>
        )}

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/track-order" className="btn-secondary w-full justify-center text-sm sm:w-auto">
            {isAr ? "تتبع طلبك" : "Track your order"}
          </Link>
          <Link to="/products" className="btn-primary w-full justify-center text-sm sm:w-auto">
            {isAr ? "مواصلة التسوق" : "Continue shopping"}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Success;
