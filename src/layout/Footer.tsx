import React, { useContext } from "react";
import { LanguageContext } from "../components/LanguageContext";
import { Link } from "react-router-dom";

export default function Footer() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#FBF1D9] text-[#1F4D2B] mt-auto border-t-2 border-[#E8A317]/40">
      <div className="page-shell py-8 sm:py-14">
        {/* Mobile Footer Layout (< md) */}
        <div className="md:hidden space-y-6">
          <div className="text-center space-y-2.5">
            <img
              src="gad-honey-logo.png"
              alt="Gad Honey - عسل جاد"
              className="h-14 w-auto object-contain mx-auto"
            />
            <p className="text-xs font-medium text-[#1F4D2B] leading-relaxed max-w-xs mx-auto">
              {language === "ar"
                ? "عسل نقي 100% خام وغير مسخن — من مناحل عسل جاد إلى بيتك مباشرة بجودة مضمونة."
                : "100% pure raw & unheated honey — straight from Gad Honey apiaries to your home."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#6B1B2A] bg-[#FFFDF7] border border-[#E8A317]/45 px-2.5 py-1 rounded-full">
                <i className="fas fa-truck text-[#E8A317]"></i>
                <span>
                  {language === "ar" ? "توصيل لجميع المحافظات" : "Egypt-wide Delivery"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1F4D2B] bg-[#FFFDF7] border border-[#E8A317]/45 px-2.5 py-1 rounded-full">
                <i className="fas fa-money-bill-wave text-[#E8A317]"></i>
                <span>
                  {language === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 bg-[#FFFDF7]/85 border border-[#E8A317]/40 rounded-2xl p-4">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold text-[#6B1B2A] border-b border-[#E8A317]/25 pb-1.5">
                {language === "ar" ? "روابط المتجر" : "Navigation"}
              </p>
              <Link to="/" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "الصفحة الرئيسية" : "Home"}
              </Link>
              <Link to="/tuotteemme" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "جميع المنتجات" : "All Products"}
              </Link>
              <Link to="/cart" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "سلة التسوق" : "Shopping Cart"}
              </Link>
              <Link to="/tarinamme" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "قصتنا" : "Our story"}
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold text-[#6B1B2A] border-b border-[#E8A317]/25 pb-1.5">
                {language === "ar" ? "خدمة العملاء" : "Customer Service"}
              </p>
              <Link to="/galleria" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "معرض الصور" : "Gallery"}
              </Link>
              <Link to="/myyntiehdot" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "شروط البيع والتوصيل" : "Sales & Delivery"}
              </Link>
              <Link to="/tietosuojaseloste" className="text-xs font-bold text-[#1F4D2B]">
                {language === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/tuotteemme"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#1F4D2B] text-[#FBF1D9] text-xs font-bold shadow-sm"
            >
              <i className="fas fa-store text-[#E8A317]"></i>
              <span>{language === "ar" ? "تصفح المتجر" : "Browse Shop"}</span>
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E8A317] bg-[#FFFDF7] text-[#1F4D2B] text-xs font-bold shadow-sm"
            >
              <i className="fas fa-shopping-bag text-[#6B1B2A]"></i>
              <span>{language === "ar" ? "سلة التسوق" : "View Cart"}</span>
            </Link>
          </div>
        </div>

        {/* Desktop Footer Layout (md+: unchanged) */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Brand Summary */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="gad-honey-logo.png"
                alt="Gad Honey - عسل جاد"
                className="h-16 w-auto object-contain"
              />
            </div>
            <p className="text-sm sm:text-base font-medium text-[#1F4D2B] leading-relaxed mb-4">
              {language === "ar"
                ? "عسل نقي 100% خام وغير مسخن — من مناحل عسل جاد إلى بيتك مباشرة بجودة مضمونة."
                : "100% pure raw & unheated honey — straight from Gad Honey apiaries to your home."}
            </p>
            <p className="text-sm text-[#6B1B2A] font-semibold flex items-center gap-2">
              <i className="fas fa-truck text-[#E8A317]"></i>
              <span>
                {language === "ar"
                  ? "التوصيل لجميع محافظات مصر"
                  : "Delivery across all Egypt governorates"}
              </span>
            </p>
            <p className="text-sm text-[#1F4D2B] font-medium mt-2 flex items-center gap-2">
              <i className="fas fa-money-bill-wave text-[#E8A317]"></i>
              <span>
                {language === "ar"
                  ? "الدفع عند الاستلام (COD)"
                  : "Cash on Delivery (COD)"}
              </span>
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="flex flex-col gap-3">
            <p className="text-base font-bold text-[#6B1B2A] mb-1">
              {language === "ar" ? "الرئيسية" : "Navigation"}
            </p>
            <Link
              to="/"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "الصفحة الرئيسية" : "Home"}
            </Link>
            <Link
              to="/tuotteemme"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "جميع المنتجات" : "All Products"}
            </Link>
            <Link
              to="/cart"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "سلة التسوق" : "Shopping Cart"}
            </Link>
            <Link
              to="/tarinamme"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "قصتنا" : "Our story"}
            </Link>
            <Link
              to="/galleria"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "معرض الصور" : "Gallery"}
            </Link>
          </div>

          {/* Customer Service & Info */}
          <div className="flex flex-col gap-3">
            <p className="text-base font-bold text-[#6B1B2A] mb-1">
              {language === "ar" ? "خدمة العملاء" : "Customer Service"}
            </p>
            <Link
              to="/myyntiehdot"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar"
                ? "شروط البيع والتوصيل"
                : "Sales and delivery conditions"}
            </Link>
            <Link
              to="/tietosuojaseloste"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
            </Link>
            <Link
              to="/galleria"
              className="text-sm sm:text-[15px] font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
            >
              {language === "ar" ? "معرض الصور" : "Gallery"}
            </Link>
          </div>

          {/* Order & Support */}
          <div>
            <p className="text-base font-bold text-[#6B1B2A] mb-3">
              {language === "ar" ? "الطلبات وتجربة العملاء" : "Orders & Feedback"}
            </p>
            <p className="text-sm text-[#1F4D2B] font-medium leading-relaxed mb-4">
              {language === "ar"
                ? "اطلب منتجاتك بسهولة وسجّل بيانات التوصيل عبر سلة التسوق، أو شاركنا تقييمك لتجربتك مع عسل جاد."
                : "Place your order easily through checkout with Cash on Delivery, or share your feedback directly on our storefront."}
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                to="/tuotteemme"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1F4D2B] text-[#FBF1D9] text-xs font-bold hover:bg-[#6B1B2A] transition-colors"
              >
                <i className="fas fa-store"></i>
                <span>{language === "ar" ? "تصفح المتجر" : "Browse Shop"}</span>
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#E8A317] bg-[#FFFDF7] text-[#1F4D2B] text-xs font-bold hover:bg-[#E8A317] transition-colors"
              >
                <i className="fas fa-shopping-bag"></i>
                <span>{language === "ar" ? "سلة التسوق" : "View Cart"}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 md:mt-12 pt-5 md:pt-6 border-t border-[#E8A317]/40 text-center text-xs sm:text-sm font-semibold text-[#1F4D2B]">
          {language === "ar" ? "جميع الحقوق محفوظة" : "Copyright"} &#169;{" "}
          {currentYear} Gad Honey
        </div>
      </div>
    </footer>
  );
}
