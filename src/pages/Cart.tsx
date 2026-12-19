import React, { useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../components/CartContext";
import { LanguageContext } from "../components/LanguageContext";
import { trackEvent } from "../lib/analytics";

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
          <Link to="/tuotteemme" className="btn-primary">
            {language === "ar" ? "تصفح المنتجات" : "Browse products"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-20 page-shell">
      <div className="max-w-3xl mx-auto bg-[#FFFDF7] border-2 border-[#E8A317]/50 rounded-2xl sm:rounded-3xl p-4 sm:p-10 shadow-sm">
        <h1 className="section-heading text-2xl sm:text-3xl mb-6 sm:mb-8">
          {language === "ar" ? "سلة التسوق" : "Your cart"}
        </h1>
        <div className="space-y-6">
          {cartItems &&
            cartItems.map((item: IItem) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 py-4 border-b border-[#E8A317]/30"
              >
                <div className="flex items-center gap-4">
                  <img
                    className="rounded-full w-14 h-14 object-cover ring-2 ring-[#E8A317]"
                    src={item.image}
                    alt={item.alt}
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1F4D2B]">
                      {item.name}
                    </h3>
                    <p className="text-[#6B1B2A] text-sm font-semibold mt-0.5">
                      {Math.round(item.price / 100)} {language === "ar" ? "ج.م / قطعة" : "EGP / pc"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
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
                    className="text-sm font-semibold text-[#6B1B2A] underline underline-offset-2 hover:text-[#1F4D2B]"
                  >
                    {language === "ar" ? "حذف" : "Remove"}
                  </button>
                </div>
              </div>
            ))}
        </div>
        {cartItems && cartItems.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mt-8 pt-6 border-t border-[#E8A317]/35">
            <div className="flex items-baseline justify-between sm:justify-start gap-2">
              <span className="text-[#1F4D2B] font-bold">
                {language === "ar" ? "الإجمالي:" : "Total:"}
              </span>
              <span className="font-display text-2xl font-bold text-[#6B1B2A]">
                {Math.round(total / 100)} {language === "ar" ? "ج.م" : "EGP"}
              </span>
            </div>
            <div className="flex flex-col-reverse sm:flex-row flex-wrap gap-3">
              <Link to="/tuotteemme" className="btn-secondary text-sm w-full sm:w-auto justify-center">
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
