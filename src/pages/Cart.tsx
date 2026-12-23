import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../components/CartContext";
import { LanguageContext } from "../components/LanguageContext";
import { trackEvent } from "../lib/analytics";
import { fetchStoreProducts } from "../api/storeApi";

interface IItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  alt: string;
}

const Cart = () => {
  const { state, dispatch } = useContext(CartContext);
  const { cartItems, total } = state;
  const [perGramIds, setPerGramIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    fetchStoreProducts().then((products) => {
      if (!mounted || !products) return;
      setPerGramIds(
        new Set(
          products
            .filter(
              (product) =>
                String(product.subtitleAr || "").includes("جرام") ||
                String(product.subtitleEn || "")
                  .toLowerCase()
                  .includes("gram")
            )
            .map((product) => String(product.id))
        )
      );
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    trackEvent({
      eventName: "cart_viewed",
      path: "/cart",
      metadata: {
        itemCount: cartItems.reduce((s: number, it: IItem) => s + it.quantity, 0),
        cartTotalEgp: Math.round((total || 0) / 100),
      },
    });
  }, []);

  const handleRemove = (item: IItem) => {
    trackEvent({
      eventName: "remove_from_cart",
      path: "/cart",
      productId: item.id,
      metadata: {
        quantityRemoved: item.quantity,
        reason: "remove_button",
      },
    });
    dispatch({ type: "REMOVE", id: item.id });
  };

  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };

  const handleIncrease = (item: IItem) => {
    trackEvent({
      eventName: "add_to_cart",
      path: "/cart",
      productId: item.id,
      metadata: { quantity: 1, source: "cart_increment" },
    });
    dispatch({ type: "INCREASE_QUANTITY", id: item.id });
  };

  const handleDecrease = (item: IItem) => {
    if (item.quantity > 1) {
      trackEvent({
        eventName: "remove_from_cart",
        path: "/cart",
        productId: item.id,
        metadata: { quantityRemoved: 1, reason: "decrement" },
      });
    }
    dispatch({ type: "DECREASE_QUANTITY", id: item.id });
  };

  if (cartItems.length < 1) {
    return (
      <div className="py-16 sm:py-24 page-shell">
        <div className="max-w-2xl mx-auto bg-[#FFFDF7] border-2 border-[#E8A317]/50 rounded-3xl p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FBF1D9] border border-[#E8A317]/60 text-[#1F4D2B] flex items-center justify-center mx-auto mb-5 text-2xl">
            <i className="fas fa-shopping-bag"></i>
          </div>
          <h1 className="section-heading text-3xl mb-3">
            {language === "ar" ? "سلة التسوق" : "Your cart"}
          </h1>
          <p className="text-[#6B1B2A]/85 text-lg mb-8">
            {language === "ar" ? "سلة التسوق فارغة حالياً." : "Your cart is currently empty."}
          </p>
          <Link to="/products" className="btn-primary">
            {language === "ar" ? "تصفح المنتجات" : "Browse products"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell py-5 sm:py-20">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8A317]/50 bg-[#FFFDF7] p-4 shadow-sm sm:rounded-3xl sm:border-2 sm:p-10">
        <h1 className="section-heading mb-4 text-center text-[22px] sm:mb-8 sm:text-start sm:text-3xl">
          {language === "ar" ? "سلة التسوق" : "Your cart"}
        </h1>
        <div className="space-y-0 sm:space-y-6">
          {cartItems &&
            cartItems.map((item: IItem) => (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 border-b border-[#E8A317]/30 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-4"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <img
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-[#E8A317] sm:h-14 sm:w-14"
                    src={item.image}
                    alt={item.alt}
                  />
                  <div>
                    <h3 className="font-display text-[17px] font-bold leading-snug text-[#1F4D2B] sm:text-xl">
                      {item.name}
                    </h3>
                    <p className="text-[#6B1B2A] text-sm font-semibold mt-0.5">
                      {Math.round(item.price / 100)}{" "}
                      {perGramIds.has(String(item.id))
                        ? language === "ar"
                          ? "ج.م / جرام"
                          : "EGP / gram"
                        : language === "ar"
                          ? "ج.م / قطعة"
                          : "EGP / pc"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 sm:justify-start">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDecrease(item)}
                      className="w-8 h-8 border border-[#E8A317]/60 bg-[#FBF1D9] text-[#1F4D2B] font-bold hover:bg-[#6B1B2A] hover:text-[#FBF1D9] rounded-lg transition-colors"
                      aria-label={
                        language === "ar" ? "إنقاص الكمية" : "Decrease quantity"
                      }
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold text-[#1F4D2B]">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleIncrease(item)}
                      className="w-8 h-8 border border-[#E8A317]/60 bg-[#FBF1D9] text-[#1F4D2B] font-bold hover:bg-[#6B1B2A] hover:text-[#FBF1D9] rounded-lg transition-colors"
                      aria-label={
                        language === "ar" ? "زيادة الكمية" : "Increase quantity"
                      }
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(item)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#6B1B2A]/25 text-sm text-[#6B1B2A] transition-colors hover:bg-[#6B1B2A] hover:text-[#FBF1D9]"
                    aria-label={language === "ar" ? "حذف المنتج" : "Remove item"}
                    title={language === "ar" ? "حذف" : "Remove"}
                  >
                    <i className="fas fa-trash-alt" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
        </div>
        {cartItems && cartItems.length > 0 && (
          <div className="mt-4 flex flex-col items-stretch justify-between gap-3 pt-1 sm:mt-8 sm:flex-row sm:items-center sm:gap-4 sm:border-t sm:border-[#E8A317]/35 sm:pt-6">
            <div className="flex items-baseline justify-between sm:justify-start gap-2">
              <span className="text-[#1F4D2B] font-bold">
                {language === "ar" ? "الإجمالي:" : "Total:"}
              </span>
              <span className="font-display text-xl font-bold text-[#6B1B2A] sm:text-2xl">
                {Math.round(total / 100)} {language === "ar" ? "ج.م" : "EGP"}
              </span>
            </div>
            <div className="flex flex-col-reverse sm:flex-row flex-wrap gap-3">
              <Link to="/products" className="btn-secondary w-full justify-center text-sm max-sm:!py-2.5 sm:w-auto">
                {language === "ar" ? "إضافة منتجات أخرى" : "Continue shopping"}
              </Link>
              <Link to="/checkout" className="btn-primary text-sm w-full sm:w-auto justify-center">
                {language === "ar" ? "إتمام الطلب" : "Proceed to checkout"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
