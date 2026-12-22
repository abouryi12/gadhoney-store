import React from "react";
import { Link } from "react-router-dom";

interface AddedToCartToastProps {
  title: string | null;
  isAr: boolean;
}

export default function AddedToCartToast({
  title,
  isAr,
}: AddedToCartToastProps) {
  if (!title) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-24 inset-x-4 sm:inset-x-auto sm:end-5 z-50 bg-[#1F4D2B] text-[#FBF1D9] border-2 border-[#E8A317] rounded-2xl shadow-2xl px-4 sm:px-5 py-3 flex items-center justify-between gap-3 sm:max-w-sm animate-fade-in"
    >
      <div className="flex items-center gap-2.5 text-sm font-bold">
        <i className="fas fa-check-circle text-[#E8A317] text-lg" aria-hidden="true" />
        <span>
          {isAr
            ? `تمت إضافة "${title}" للسلة`
            : `Added "${title}" to cart`}
        </span>
      </div>
      <Link
        to="/cart"
        className="shrink-0 px-3 py-1.5 rounded-lg bg-[#E8A317] text-[#1F4D2B] text-xs font-bold hover:bg-[#FBF1D9] transition-colors"
      >
        {isAr ? "عرض السلة" : "View Cart"}
      </Link>
    </div>
  );
}
