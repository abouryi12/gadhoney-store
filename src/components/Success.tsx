import React, { useContext, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { LanguageContext } from "./LanguageContext";
import FeedbackWidget from "./FeedbackWidget";

const Success = () => {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const isAr = language === "ar";
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    confirmationHeadingRef.current?.focus();
  }, []);

  const lastOrder = useMemo(() => {
    try {
      const raw = localStorage.getItem("lastOrder");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  return (
    <div className="py-16 sm:py-24 page-shell">
      <div className="max-w-2xl mx-auto bg-[#FFFDF7] border-2 border-[#E8A317]/60 rounded-3xl p-8 sm:p-10 text-center shadow-sm">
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
          <div className="text-start bg-[#FBF1D9] border border-[#E8A317]/45 rounded-2xl p-5 mb-8 space-y-2 text-sm text-[#1F4D2B]">
            <div className="flex justify-between">
              <span className="font-bold">
                {isAr ? "رقم الطلب:" : "Order Number:"}
              </span>
              <span className="font-bold text-[#6B1B2A]">
                {lastOrder.orderNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">{isAr ? "الاسم:" : "Name:"}</span>
              <span>{lastOrder.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">
                {isAr ? "رقم الواتساب:" : "WhatsApp:"}
              </span>
              <span dir="ltr">{lastOrder.whatsapp}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">
                {isAr ? "المحافظة:" : "Governorate:"}
              </span>
              <span>{lastOrder.governorate}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-bold shrink-0">
                {isAr ? "العنوان:" : "Address:"}
              </span>
              <span className="text-end">{lastOrder.address}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8A317]/35">
              <span className="font-bold">
                {isAr ? "طريقة الدفع:" : "Payment:"}
              </span>
              <span className="font-bold text-[#1F4D2B]">
                {isAr ? "الدفع عند الاستلام" : "Cash on Delivery"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">
                {isAr ? "الإجمالي:" : "Total:"}
              </span>
              <span className="font-bold text-base text-[#6B1B2A]">
                {Math.round((lastOrder.totalAmount || 0) / 100)}{" "}
                {isAr ? "ج.م" : "EGP"}
              </span>
            </div>
          </div>
        )}

        <div className="mb-8">
          <FeedbackWidget pagePath="/success" compact />
        </div>

        <Link to="/tuotteemme" className="btn-primary">
          {isAr ? "مواصلة التسوق" : "Continue shopping"}
        </Link>
      </div>
    </div>
  );
};

export default Success;
