import React, { useContext, useEffect, useRef, useState } from "react";
import { LanguageContext } from "./LanguageContext";
import { submitCustomerFeedback } from "../api/storeApi";
import { getSessionId } from "../lib/analytics";

interface FeedbackWidgetProps {
  pagePath?: string;
  compact?: boolean;
}

const CATEGORIES = [
  { value: "Product quality", ar: "جودة المنتج", en: "Product quality" },
  { value: "Website experience", ar: "تجربة الموقع", en: "Website experience" },
  { value: "Delivery experience", ar: "تجربة التوصيل", en: "Delivery experience" },
  { value: "Customer service", ar: "خدمة العملاء", en: "Customer service" },
  { value: "Other", ar: "أخرى", en: "Other" },
];

export default function FeedbackWidget({
  pagePath = "/",
  compact = false,
}: FeedbackWidgetProps) {
  const { language } = useContext(LanguageContext) as { language: string };
  const isAr = language === "ar";

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [category, setCategory] = useState("Website experience");
  const [comment, setComment] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const categoryMenuRef = useRef<HTMLDivElement>(null);
  const selectedCategory = CATEGORIES.find((item) => item.value === category) ?? CATEGORIES[0];

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!categoryMenuRef.current?.contains(event.target as Node)) {
        setCategoryOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (rating < 1) {
      setError(isAr ? "من فضلك اختر عدد النجوم أولاً." : "Please choose a star rating first.");
      return;
    }
    setSubmitting(true);
    const res = await submitCustomerFeedback({
      rating,
      category,
      comment: comment.trim(),
      sessionId: getSessionId(),
      pagePath,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(
        res.error ||
          (isAr
            ? "تعذر إرسال تقييمك حالياً. يرجى المحاولة مرة أخرى."
            : "Could not send feedback right now. Please try again.")
      );
      return;
    }

    setSubmitted(true);
    setComment("");
  };

  if (submitted) {
    return (
      <div className="bg-[#EEF5F0] border border-[#1F4D2B]/30 rounded-2xl p-5 text-center">
        <p className="font-bold text-[#1F4D2B] text-sm sm:text-base">
          {isAr
            ? "شكراً لمشاركتنا رأيك! تم إرسال تقييمك للمراجعة وسيظهر في آراء العملاء فور الموافقة عليه."
            : "Thank you! Your review has been submitted and will appear in Customer Reviews once approved."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`feedback-widget bg-[#FFFDF7] border border-[#E8A317]/50 rounded-2xl text-start ${
        compact ? "p-4 sm:p-5 space-y-3" : "p-5 sm:p-6 space-y-4"
      }`}
    >
      <div>
        <h3 className="font-display text-base sm:text-lg font-bold text-[#1F4D2B]">
          {isAr ? "شاركنا تقييمك وملاحظاتك" : "Share Your Feedback"}
        </h3>
        <p className="text-xs sm:text-sm text-[#6B1B2A] mt-0.5">
          {isAr
            ? "تقييم سريع دون الحاجة لإدخال أي بيانات شخصية"
            : "Quick anonymous feedback — no personal info required"}
        </p>
      </div>

      {/* Star Rating */}
      <div className="feedback-rating-row flex items-center gap-2">
        <span className="text-sm sm:text-base font-bold text-[#1F4D2B]">
          {isAr ? "التقييم:" : "Rating:"}
        </span>
        <div
          className="feedback-stars flex items-center gap-1.5"
          dir="ltr"
          role="radiogroup"
          aria-label={isAr ? "اختر التقييم من 1 إلى 5" : "Choose a rating from 1 to 5"}
          onMouseLeave={() => setHoveredRating(0)}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoveredRating(star)}
              onFocus={() => setHoveredRating(star)}
              onBlur={() => setHoveredRating(0)}
              onClick={() => setRating((current) => (current === star ? 0 : star))}
              aria-label={`${star} / 5`}
              aria-checked={rating === star}
              role="radio"
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A317] focus-visible:ring-offset-2 ${
                star <= (hoveredRating || rating)
                  ? "text-[#E8A317] bg-[#1F4D2B] scale-105"
                  : "text-[#6B1B2A]/55 bg-[#FBF1D9] hover:bg-[#F6E9C8]"
              }`}
            >
              <i className="fas fa-star text-base"></i>
            </button>
          ))}
        </div>
        <span className="text-xs sm:text-sm font-bold text-[#6B1B2A] min-w-[4.5rem]">
          {rating ? (isAr ? `${rating} من 5` : `${rating} of 5`) : isAr ? "اختر النجوم" : "Choose stars"}
        </span>
      </div>

      <div className="feedback-fields grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
            {isAr ? "نوع الملاحظة (اختياري)" : "Category (optional)"}
          </label>
          <div className="relative" ref={categoryMenuRef}>
            <button
              type="button"
              onClick={() => setCategoryOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setCategoryOpen(false);
              }}
              aria-haspopup="listbox"
              aria-expanded={categoryOpen}
              className="feedback-category-trigger w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#E8A317]/60 bg-white text-xs sm:text-sm font-semibold text-[#1F4D2B] focus:outline-none focus:border-[#1F4D2B]"
            >
              <span>{isAr ? selectedCategory.ar : selectedCategory.en}</span>
              <i
                aria-hidden="true"
                className={`fas fa-chevron-down text-[#B87A14] transition-transform duration-200 ${
                  categoryOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {categoryOpen && (
              <div
                className="feedback-category-menu absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-[#E8A317]/50 bg-[#FFFDF7] p-1.5 shadow-xl"
                role="listbox"
                aria-label={isAr ? "نوع الملاحظة" : "Feedback category"}
              >
                {CATEGORIES.map((item) => {
                  const selected = item.value === category;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setCategory(item.value);
                        setCategoryOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-start text-xs sm:text-sm transition-colors ${
                        selected
                          ? "bg-[#1F4D2B] text-[#FBF1D9] font-bold"
                          : "text-[#1F4D2B] hover:bg-[#FBF1D9]"
                      }`}
                    >
                      <span>{isAr ? item.ar : item.en}</span>
                      {selected && <i aria-hidden="true" className="fas fa-check text-[#E8A317]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-[#1F4D2B] mb-1.5">
            {isAr ? "تعليقك (اختياري)" : "Comment (optional)"}
          </label>
          <input
            type="text"
            maxLength={500}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isAr ? "اكتب ملاحظتك باختصار..." : "Write a brief note..."
            }
            className="w-full p-2.5 rounded-xl border border-[#E8A317]/60 bg-white text-sm font-medium text-[#1F4D2B] placeholder:text-[#6B1B2A]/70 focus:outline-none focus:border-[#1F4D2B]"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs font-bold text-[#6B1B2A]">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="feedback-submit btn-emerald text-xs sm:text-sm px-5 py-2.5"
      >
        {submitting
          ? isAr
            ? "جاري الإرسال..."
            : "Sending..."
          : isAr
            ? "إرسال التقييم"
            : "Submit Feedback"}
      </button>
    </form>
  );
}
