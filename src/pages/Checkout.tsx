import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";
import { CartContext } from "../components/CartContext";
import { LanguageContext } from "../components/LanguageContext";
import { fetchStoreSettings, submitStoreOrder } from "../api/storeApi";
import { flushAnalyticsQueue, getSessionId, trackEvent } from "../lib/analytics";

const EGYPT_GOVERNORATES = [
  { ar: "القاهرة", en: "Cairo" },
  { ar: "الجيزة", en: "Giza" },
  { ar: "الإسكندرية", en: "Alexandria" },
  { ar: "الدقهلية", en: "Dakahlia" },
  { ar: "الشرقية", en: "Sharqia" },
  { ar: "المنوفية", en: "Monufia" },
  { ar: "القليوبية", en: "Qalyubia" },
  { ar: "البحيرة", en: "Beheira" },
  { ar: "الغربية", en: "Gharbia" },
  { ar: "كفر الشيخ", en: "Kafr El Sheikh" },
  { ar: "دمياط", en: "Damietta" },
  { ar: "بورسعيد", en: "Port Said" },
  { ar: "الإسماعيلية", en: "Ismailia" },
  { ar: "السويس", en: "Suez" },
  { ar: "الفيوم", en: "Faiyum" },
  { ar: "بني سويف", en: "Beni Suef" },
  { ar: "المنيا", en: "Minya" },
  { ar: "أسيوط", en: "Asyut" },
  { ar: "سوهاج", en: "Sohag" },
  { ar: "قنا", en: "Qena" },
  { ar: "الأقصر", en: "Luxor" },
  { ar: "أسوان", en: "Aswan" },
  { ar: "البحر الأحمر", en: "Red Sea" },
  { ar: "الوادي الجديد", en: "New Valley" },
  { ar: "مطروح", en: "Matrouh" },
  { ar: "شمال سيناء", en: "North Sinai" },
  { ar: "جنوب سيناء", en: "South Sinai" },
];

type FormErrors = {
  fullName?: string;
  whatsapp?: string;
  altPhone?: string;
  governorate?: string;
  address?: string;
};

const normalizeEgyptianMobile = (value: string) =>
  value.replace(/[^0-9]/g, "").slice(0, 11);

const isEgyptianMobile = (value: string) => /^01\d{9}$/.test(value);

const Checkout = () => {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const isAr = language === "ar";
  const navigate = useNavigate();
  const { state } = useContext(CartContext);
  const productsTotalAmount = state.total;

  const [customerDetails, setCustomerDetails] = useState({
    fullName: "",
    whatsapp: "",
    altPhone: "",
    governorate: "",
    address: "",
  });
  const [shippingFeeEgp, setShippingFeeEgp] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchStoreSettings().then((settings) => {
      if (!cancelled) setShippingFeeEgp(settings.shippingFeeEgp);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const shippingAmount = shippingFeeEgp === null ? null : shippingFeeEgp * 100;
  const totalAmount =
    shippingAmount === null
      ? productsTotalAmount
      : productsTotalAmount + shippingAmount;
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [governorateOpen, setGovernorateOpen] = useState(false);
  const [governorateSearch, setGovernorateSearch] = useState("");
  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const whatsappInputRef = useRef<HTMLInputElement>(null);
  const altPhoneInputRef = useRef<HTMLInputElement>(null);
  const governorateButtonRef = useRef<HTMLButtonElement>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);

  // Prevent duplicate submission and track checkout abandonment accurately without PII
  const submittingRef = useRef(false);
  const submittedRef = useRef(false);
  const lastFieldRef = useRef<string>("page_load_before_form");
  const touchedFieldsRef = useRef<Set<string>>(new Set());
  const mountedAtRef = useRef<number>(Date.now());
  const attemptOrderRef = useRef<string>(
    `GH-26-${Math.floor(2500 + Math.random() * 7000)}`
  );
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    trackEvent({
      eventName: "checkout_started",
      path: "/checkout",
      metadata: {
        itemCount: state.cartItems?.length || 0,
        cartTotalEgp: Math.round((productsTotalAmount || 0) / 100),
      },
    });

    const emitAbandonment = () => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      trackEvent(
        {
          eventName: "checkout_abandoned",
          path: "/checkout",
          metadata: {
            lastField: lastFieldRef.current,
            touchedCount: touchedFieldsRef.current.size,
            cartTotalEgp: Math.round((productsTotalAmount || 0) / 100),
            durationSec: Math.round((Date.now() - mountedAtRef.current) / 1000),
          },
        },
        { useBeacon: true }
      );
      flushAnalyticsQueue(true);
    };

    window.addEventListener("pagehide", emitAbandonment);
    return () => {
      window.removeEventListener("pagehide", emitAbandonment);
      emitAbandonment();
    };
  }, []);

  const markFieldFocus = (fieldName: string) => {
    lastFieldRef.current = fieldName;
    touchedFieldsRef.current.add(fieldName);
  };

  const validateForm = () => {
    const formErrors: FormErrors = {};

    if (!customerDetails.fullName.trim()) {
      formErrors.fullName = isAr
        ? "يرجى كتابة الاسم بالكامل"
        : "Full name is required";
    }
    const whatsapp = normalizeEgyptianMobile(customerDetails.whatsapp);
    const altPhone = normalizeEgyptianMobile(customerDetails.altPhone);

    if (!whatsapp) {
      formErrors.whatsapp = isAr
        ? "يرجى كتابة رقم الواتساب"
        : "WhatsApp number is required";
    } else if (!isEgyptianMobile(whatsapp)) {
      formErrors.whatsapp = isAr
        ? "رقم الواتساب يجب أن يكون 11 رقمًا ويبدأ بـ 01"
        : "WhatsApp number must be 11 digits and start with 01";
    }
    if (customerDetails.altPhone.trim() && !isEgyptianMobile(altPhone)) {
      formErrors.altPhone = isAr
        ? "رقم الهاتف يجب أن يكون 11 رقمًا ويبدأ بـ 01"
        : "Phone number must be 11 digits and start with 01";
    }
    if (!customerDetails.governorate) {
      formErrors.governorate = isAr
        ? "يرجى اختيار المحافظة"
        : "Please select a governorate";
    }
    if (!customerDetails.address.trim()) {
      formErrors.address = isAr
        ? "يرجى كتابة العنوان بالكامل"
        : "Full address is required";
    }

    setErrors(formErrors);
    const invalidFields = Object.keys(formErrors);
    if (invalidFields.length > 0) {
      const fieldTargets: Record<string, React.RefObject<HTMLElement>> = {
        fullName: fullNameInputRef,
        whatsapp: whatsappInputRef,
        altPhone: altPhoneInputRef,
        governorate: governorateButtonRef,
        address: addressInputRef,
      };
      const firstInvalidField = invalidFields[0];
      const target = fieldTargets[firstInvalidField]?.current;
      requestAnimationFrame(() => {
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => target?.focus(), 350);
      });
      trackEvent({
        eventName: "checkout_validation_failed",
        path: "/checkout",
        metadata: { invalidFields },
      });
      return false;
    }
    return true;
  };

  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;
    const nextValue =
      name === "whatsapp" || name === "altPhone"
        ? normalizeEgyptianMobile(value)
        : value;
    setCustomerDetails((prev) => ({
      ...prev,
      [name]: nextValue,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const filteredGovernorates = EGYPT_GOVERNORATES.filter((gov) => {
    const query = governorateSearch.trim().toLowerCase();
    if (!query) return true;
    return gov.ar.toLowerCase().includes(query) || gov.en.toLowerCase().includes(query);
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current || loading) return;
    setSubmitError("");
    if (!validateForm()) return;

    submittingRef.current = true;
    setLoading(true);

    const sessionId = getSessionId();
    const orderNumber = attemptOrderRef.current;

    const result = await submitStoreOrder({
      orderNumber,
      idempotencyKey: idempotencyKeyRef.current,
      sessionId,
      fullName: customerDetails.fullName.trim(),
      whatsapp: normalizeEgyptianMobile(customerDetails.whatsapp),
      altPhone: normalizeEgyptianMobile(customerDetails.altPhone),
      governorate: customerDetails.governorate,
      address: customerDetails.address.trim(),
      totalAmount,
      products: state.cartItems,
    });

    if (!result.ok || !result.order) {
      submittingRef.current = false;
      setLoading(false);
      const serverError = result.error || "";
      const friendlyError = serverError.includes(
        "Too many unconfirmed orders"
      )
        ? isAr
          ? "عندك 3 طلبات لسه غير مؤكدة بنفس رقم الواتساب، فالمتجر وقف استقبال طلب جديد مؤقتًا. أكّد أو ألغِ طلبًا منهم الأول، وبعدين جرّب تاني. السلة محفوظة."
          : "You already have 3 unconfirmed orders with this WhatsApp number, so new orders are temporarily paused. Confirm or cancel one first, then try again. Your cart was preserved."
        : serverError.includes("Too many order attempts")
          ? isAr
            ? "حصلت محاولات طلب كتير في وقت قصير. استنى شوية وجرّب تاني. السلة محفوظة."
            : "Too many order attempts in a short time. Please wait a little and try again. Your cart was preserved."
          : serverError.includes("غير متاحة حاليًا")
            ? serverError
            : serverError.includes("limited to")
              ? isAr
                ? "الكمية أكبر من الحد المسموح لطلب الدفع عند الاستلام. قلّل الكمية أو تواصل مع المتجر للطلبات الكبيرة. السلة محفوظة."
                : "This quantity is above the cash-on-delivery order limit. Reduce it or contact the store for bulk orders. Your cart was preserved."
              : isAr
                ? "تعذر إرسال الطلب للخادم. لم يتم تفريغ السلة — يرجى التأكد من الاتصال والمحاولة مرة أخرى."
                : "Could not confirm your order with the server. Your cart was preserved — please check your connection and try again.";
      setSubmitError(friendlyError);
      return;
    }

    submittedRef.current = true;
    // Confirmation details for the success page, briefly, in this tab only.
    const confirmedOrder = {
      orderNumber: result.order.orderNumber,
      totalAmount: result.order.totalEgp * 100,
      paymentMethod: "cash_on_delivery",
      createdAt: result.order.createdAt,
      expiresAt: Date.now() + 15 * 60 * 1000,
      shippingFeeEgp: shippingFeeEgp ?? 0,
      customerName: customerDetails.fullName.trim(),
      governorate: customerDetails.governorate,
      address: customerDetails.address.trim(),
      items: (state.cartItems || []).map(
        (item: { name: string; quantity: number; price: number }) => ({
          name: item.name,
          quantity: item.quantity,
          lineTotalEgp: Math.round((item.price * item.quantity) / 100),
        })
      ),
    };

    try {
      sessionStorage.setItem(
        "gadHoneyLastOrder",
        JSON.stringify(confirmedOrder)
      );
      localStorage.removeItem("lastOrder");
      localStorage.removeItem("userHasPurchased");
      // Remember this order on the customer's own device so the tracking
      // page opens ready without them copying the order number.
      localStorage.setItem(
        "gadHoneyTrackOrder",
        JSON.stringify({
          orderNumber: result.order.orderNumber,
          whatsapp: customerDetails.whatsapp.replace(/[^0-9]/g, ""),
          savedAt: Date.now(),
        })
      );
    } catch {
      // Confirmation storage is optional and must not block checkout.
    }
    submittingRef.current = false;
    setLoading(false);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    // Do not clear the cart here. PrivateRoute redirects /checkout home when
    // the cart becomes empty, and that redirect can win over navigation to
    // /success. Success clears the cart after it has mounted.
    navigate("/success", { replace: true });
  };

  return (
    <div className="checkout-page page-shell py-5 sm:py-20">
      <div className="checkout-card mx-auto max-w-3xl rounded-2xl border border-[#E8A317]/50 bg-[#FFFDF7] p-4 shadow-sm sm:rounded-3xl sm:border-2 sm:p-10">
        <h1 className="section-heading mb-4 text-center text-[22px] sm:mb-8 sm:text-start sm:text-3xl">
          {isAr ? "إتمام الطلب" : "Checkout"}
        </h1>

        {/* Order Summary */}
        <div className="checkout-summary mb-5 rounded-2xl border border-[#E8A317]/40 bg-[#FBF1D9] p-4 sm:mb-8 sm:p-5">
          <h2 className="mb-2.5 text-base font-bold text-[#1F4D2B] sm:mb-3 sm:text-lg">
            {isAr ? "ملخص الطلب" : "Order Summary"}
          </h2>
          {state.cartItems && state.cartItems.length > 0 && (
            <div className="space-y-2 mb-4 pb-3 border-b border-[#E8A317]/30">
              {state.cartItems.map(
                (item: {
                  id: string;
                  name: string;
                  quantity: number;
                  price: number;
                }) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center gap-3 text-sm text-[#1F4D2B]"
                  >
                    <span className="min-w-0">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-[#6B1B2A] shrink-0">
                      {Math.round((item.price * item.quantity) / 100)}{" "}
                      {isAr ? "ج.م" : "EGP"}
                    </span>
                  </div>
                )
              )}
            </div>
          )}
          <div className="space-y-2 text-sm text-[#1F4D2B]">
            <div className="flex justify-between items-center gap-3">
              <span className="font-bold">
                {isAr ? "إجمالي المنتجات:" : "Products subtotal:"}
              </span>
              <span className="font-bold">
                {Math.round(productsTotalAmount / 100)} {isAr ? "ج.م" : "EGP"}
              </span>
            </div>
            <div className="flex justify-between items-center gap-3">
              <span className="font-bold">
                {isAr ? "رسوم الشحن:" : "Shipping:"}
              </span>
              <span className="font-bold text-[#6B1B2A]">
                {shippingFeeEgp === null
                  ? isAr
                    ? "جاري حسابها..."
                    : "Calculating..."
                  : shippingFeeEgp === 0
                    ? isAr
                      ? "مجاني"
                      : "Free"
                    : `${shippingFeeEgp} ${isAr ? "ج.م" : "EGP"}`}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#E8A317]/30 flex justify-between items-center gap-3">
            <span className="text-[#1F4D2B] font-bold">
              {shippingFeeEgp === null
                ? isAr
                  ? "الإجمالي قبل الشحن:"
                  : "Total before shipping:"
                : isAr
                  ? "الإجمالي عند الاستلام:"
                  : "Total due on delivery:"}
            </span>
            <span className="shrink-0 whitespace-nowrap font-display text-xl font-bold text-[#6B1B2A] sm:text-2xl">
              {Math.round(totalAmount / 100)} {isAr ? "ج.م" : "EGP"}
            </span>
          </div>
        </div>

        {/* Payment Method: Cash on Delivery Only */}
        <div className="checkout-payment mb-5 sm:mb-8">
          <h2 className="mb-2.5 text-base font-bold text-[#1F4D2B] sm:mb-3 sm:text-lg">
            {isAr ? "طريقة الدفع:" : "Payment Method:"}
          </h2>
          <div className="relative p-4 sm:p-5 rounded-2xl border-2 border-[#1F4D2B] bg-[#EEF5F0] flex items-center gap-4 shadow-sm">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#1F4D2B] text-[#E8A317] flex items-center justify-center text-base sm:text-xl shrink-0">
              <i className="fas fa-hand-holding-usd"></i>
            </div>
            <div className="flex-grow">
              <p className="font-bold text-base text-[#1F4D2B]">
                {isAr ? "الدفع عند الاستلام" : "Cash on Delivery"}
              </p>
              <p className="text-xs sm:text-sm text-[#1F4D2B]/80 mt-0.5">
                {isAr
                  ? "ادفع نقداً لمندوب الشحن عند استلام طلبك وفحصه"
                  : "Pay in cash to the courier upon receiving your order"}
              </p>
            </div>
            <span className="w-7 h-7 rounded-full bg-[#1F4D2B] text-[#FBF1D9] flex items-center justify-center text-xs shrink-0">
              ✓
            </span>
          </div>
        </div>

        {/* Customer Details Form */}
        <form onSubmit={handleSubmit} className="checkout-form space-y-4 sm:space-y-5">
          <div>
            <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
              {isAr ? "الاسم بالكامل:" : "Full Name:"}{" "}
              <span className="text-[#6B1B2A]">*</span>
            </label>
            <input
              ref={fullNameInputRef}
              name="fullName"
              type="text"
              data-clarity-mask="true"
              value={customerDetails.fullName}
              onFocus={() => markFieldFocus("fullName")}
              onChange={handleInputChange}
              placeholder={isAr ? "اكتب اسمك الثلاثي أو الكامل" : "Enter your full name"}
              className="p-3 w-full bg-white border border-[#E8A317]/60 rounded-xl text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B] focus:ring-1 focus:ring-[#1F4D2B]"
            />
            {errors.fullName && (
              <p className="mt-1.5 text-sm font-medium text-[#6B1B2A]">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
                {isAr ? "رقم الواتساب:" : "WhatsApp Number:"}{" "}
                <span className="text-[#6B1B2A]">*</span>
              </label>
              <input
                ref={whatsappInputRef}
                name="whatsapp"
                type="tel"
                dir="ltr"
                inputMode="numeric"
                maxLength={11}
                pattern="01[0-9]{9}"
                data-clarity-mask="true"
                value={customerDetails.whatsapp}
                onFocus={() => markFieldFocus("whatsapp")}
                onChange={handleInputChange}
                placeholder="01xxxxxxxxx"
                className="p-3 w-full bg-white border border-[#E8A317]/60 rounded-xl text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B] focus:ring-1 focus:ring-[#1F4D2B]"
              />
              {errors.whatsapp && (
                <p className="mt-1.5 text-sm font-medium text-[#6B1B2A]">
                  {errors.whatsapp}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
                {isAr ? "رقم هاتف آخر:" : "Alternative Phone:"}{" "}
                <span className="text-xs font-normal text-[#6B1B2A]/75">
                  {isAr ? "(اختياري)" : "(Optional)"}
                </span>
              </label>
              <input
                ref={altPhoneInputRef}
                name="altPhone"
                type="tel"
                dir="ltr"
                inputMode="numeric"
                maxLength={11}
                pattern="01[0-9]{9}"
                data-clarity-mask="true"
                value={customerDetails.altPhone}
                onFocus={() => markFieldFocus("altPhone")}
                onChange={handleInputChange}
                placeholder="01xxxxxxxxx"
                className="p-3 w-full bg-white border border-[#E8A317]/60 rounded-xl text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B] focus:ring-1 focus:ring-[#1F4D2B]"
              />
              {errors.altPhone && (
                <p className="mt-1.5 text-sm font-medium text-[#6B1B2A]">
                  {errors.altPhone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
              {isAr ? "المحافظة:" : "Governorate:"}{" "}
              <span className="text-[#6B1B2A]">*</span>
            </label>
            <div className="governorate-picker relative">
              <button
                ref={governorateButtonRef}
                type="button"
                onClick={() => {
                  markFieldFocus("governorate");
                  setGovernorateOpen((open) => !open);
                  setGovernorateSearch("");
                }}
                aria-haspopup="listbox"
                aria-expanded={governorateOpen}
                className="w-full p-3 bg-white border border-[#E8A317]/60 rounded-xl text-[#1F4D2B] text-start flex items-center justify-between gap-3 focus:outline-none focus:border-[#1F4D2B] focus:ring-1 focus:ring-[#1F4D2B]"
              >
                <span>
                  {customerDetails.governorate ||
                    (isAr ? "— اختر المحافظة —" : "— Select Governorate —")}
                </span>
                <i className={`fas fa-chevron-down text-[#B87A14] transition-transform ${governorateOpen ? "rotate-180" : ""}`} />
              </button>

              {governorateOpen && (
                <div className="governorate-menu absolute z-30 mt-2 w-full bg-[#FFFDF7] border border-[#E8A317]/60 rounded-xl p-2 shadow-xl">
                  <div className="relative mb-2">
                    <i className="fas fa-search absolute top-1/2 -translate-y-1/2 end-3 text-[#B87A14] text-xs" />
                    <input
                      autoFocus
                      type="search"
                      value={governorateSearch}
                      onChange={(event) => setGovernorateSearch(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setGovernorateOpen(false);
                      }}
                      placeholder={isAr ? "ابحث عن المحافظة..." : "Search governorates..."}
                      className="w-full py-2.5 pe-9 ps-3 bg-white border border-[#E8A317]/50 rounded-lg text-sm text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B]"
                    />
                  </div>
                  <div className="governorate-options overflow-y-auto" role="listbox">
                    {filteredGovernorates.length > 0 ? (
                      filteredGovernorates.map((gov) => {
                        const value = isAr ? gov.ar : gov.en;
                        const selected = customerDetails.governorate === value;
                        return (
                          <button
                            key={gov.en}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              setCustomerDetails((prev) => ({ ...prev, governorate: value }));
                              setErrors((prev) => ({ ...prev, governorate: undefined }));
                              setGovernorateOpen(false);
                              setGovernorateSearch("");
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-start text-sm font-semibold transition-colors ${
                              selected
                                ? "bg-[#1F4D2B] text-[#FBF1D9]"
                                : "text-[#1F4D2B] hover:bg-[#FBF1D9]"
                            }`}
                          >
                            {value}
                          </button>
                        );
                      })
                    ) : (
                      <p className="px-3 py-4 text-center text-sm font-semibold text-[#6B1B2A]">
                        {isAr ? "لا توجد محافظة مطابقة" : "No matching governorate"}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            {errors.governorate && (
              <p className="mt-1.5 text-sm font-medium text-[#6B1B2A]">
                {errors.governorate}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
              {isAr ? "العنوان كامل:" : "Full Address:"}{" "}
              <span className="text-[#6B1B2A]">*</span>
            </label>
            <textarea
              ref={addressInputRef}
              name="address"
              rows={3}
              data-clarity-mask="true"
              value={customerDetails.address}
              onFocus={() => markFieldFocus("address")}
              onChange={handleInputChange}
              placeholder={
                isAr
                  ? "المركز / الحي، اسم الشارع، رقم العقار، الدور، الشقة، وأقرب علامة مميزة"
                  : "District, street name, building, floor, apartment, and nearest landmark"
              }
              className="p-3 w-full bg-white border border-[#E8A317]/60 rounded-xl text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B] focus:ring-1 focus:ring-[#1F4D2B]"
            />
            {errors.address && (
              <p className="mt-1.5 text-sm font-medium text-[#6B1B2A]">
                {errors.address}
              </p>
            )}
          </div>

          {submitError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FDF0F2] border-2 border-[#6B1B2A]/40 text-[#6B1B2A] text-sm font-bold flex items-start gap-2.5"
            >
              <i className="fas fa-exclamation-triangle mt-0.5 shrink-0"></i>
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-2 w-full sm:w-auto px-10 py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Spinner />
            ) : (
              <>
                <i className="fas fa-check-circle"></i>
                <span>{isAr ? "تأكيد الطلب" : "Confirm Order"}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
