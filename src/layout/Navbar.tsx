import { useState, useContext } from "react";
import { Link, useLocation, useMatch, useNavigate, useResolvedPath } from "react-router-dom";
import LanguageSelector from "../components/LanguageSelector";
import { LanguageContext } from "../components/LanguageContext";
import { CartContext } from "../components/CartContext";
import { SHOP } from "../config";
import { trackEvent } from "../lib/analytics";
import React from "react";

interface CustomLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function Navbar() {
  const { state } = useContext(CartContext);
  const cartItemsCount = state.cartItems.reduce(
    (count: any, item: { quantity: any }) => count + item.quantity,
    0
  );

  const { language, setLanguage } = useContext(LanguageContext);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const isAr = language === "ar";

  const mobileNavItems = [
    { to: "/", icon: "fa-home", ar: "الرئيسية", en: "Home" },
    { to: "/#featured-products", icon: "fa-tag", ar: "العروض", en: "Offers" },
    { to: "/products", icon: "fa-shopping-basket", ar: "منتجاتنا", en: "Products" },
    { to: "/our-story", icon: "fa-seedling", ar: "قصتنا", en: "Our story" },
    { to: "/gallery", icon: "fa-images", ar: "المعرض", en: "Gallery" },
    { to: "/track-order", icon: "fa-truck-fast", ar: "تتبع طلبك", en: "Track order" },
  ];

  const toggleSideNav = () => {
    setIsOpen(!isOpen);
  };

  const closeNav = () => setIsOpen(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      trackEvent({
        eventName: "search_performed",
        path: "/",
        metadata: { queryLength: q.length },
      });
    }
    navigate(q ? `/?q=${encodeURIComponent(q)}#featured-products` : "/#featured-products");
    setTimeout(() => {
      document.getElementById("featured-products")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
    closeNav();
  };

  const desktopLinkClass =
    "text-[16px] xl:text-[17px] font-bold text-[#13301A] leading-none bg-transparent transition-colors duration-200 hover:text-[#6B1B2A] whitespace-nowrap";


  const logo = (
    <Link to="/" onClick={closeNav} className="flex items-center group shrink-0">
      <img
        className="h-14 w-auto object-contain drop-shadow-[0_1px_2px_rgba(20,48,30,0.25)] transition-transform duration-200 group-hover:scale-105 sm:h-16"
        src="gad-honey-logo.png"
        alt="Gad Honey - عسل جاد"
      />
    </Link>
  );

  return (
    <header className="sticky top-0 w-full z-50">
      {/* Main Sticky Navigation Bar — centered logo on desktop */}
      <div className="border-b border-[#E8A317]/40 bg-[#FBF1D9]/95 backdrop-blur-md shadow-sm">
        <div className="page-shell">
          {/* Mobile Bar ONLY (< lg): Cart on Left, Logo Centered, Sidebar Menu on Right */}
          <div
            dir="ltr"
            className="grid grid-cols-[1fr_auto_1fr] items-center py-2.5 gap-2 lg:hidden"
          >
            {/* Mobile Left: Cart + Language Switch */}
            <div className="justify-self-start flex items-center gap-1.5">
              {SHOP && (
                <Link
                  to="/cart"
                  onClick={closeNav}
                  aria-label={language === "ar" ? "سلة التسوق" : "Cart"}
                  className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8A317]/60 bg-[#6B1B2A] text-[#FBF1D9]"
                >
                  <i className="fas fa-shopping-bag text-sm text-[#E8A317]"></i>
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-[#E8A317] text-[#1F4D2B] text-[10px] font-bold min-w-[1.15rem] h-[1.15rem] px-1 inline-flex justify-center items-center rounded-full">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
              )}
            </div>

            <div className="justify-self-center">{logo}</div>

            {/* Mobile Right: Sidebar Toggle Button */}
            <div className="justify-self-end flex items-center">
              <button
                className={`relative z-[60] inline-flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full transition-colors duration-300 ${
                  isOpen ? "bg-[#1F4D2B]" : "border border-[#E8A317]/50 bg-[#FFFDF7]"
                }`}
                onClick={toggleSideNav}
                id="toggleButton" 
                aria-label={
                  language === "ar"
                    ? isOpen
                      ? "إغلاق القائمة"
                      : "فتح القائمة"
                    : isOpen
                      ? "Close menu"
                      : "Open menu"
                }
                aria-expanded={isOpen}
              >
                <span
                  aria-hidden="true"
                  className={`block h-[2px] w-5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "translate-y-[3.5px] rotate-45 bg-[#FBF1D9]" : "bg-[#1F4D2B]"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`block h-[2px] w-5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "-translate-y-[3.5px] -rotate-45 bg-[#FBF1D9]" : "bg-[#1F4D2B]"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Desktop Bar (lg+) */}
          <div className="hidden lg:grid lg:grid-cols-12 items-center py-3 gap-4">
            {/* Desktop Left/Start Nav Links */}
            <ul className="lg:col-span-5 flex items-center gap-5 xl:gap-6">
              <li>
                <Link className={desktopLinkClass} to="/" onClick={closeNav}>
                  {language === "ar" ? "الرئيسية" : "Home"}
                </Link>
              </li>
              <li>
                <a
                  className={desktopLinkClass}
                  href="/#featured-products"
                  onClick={closeNav}
                >
                  {language === "ar" ? "العروض" : "Offers"}
                </a>
              </li>
              <li>
                <Link
                  className={desktopLinkClass}
                  to="/products"
                  onClick={closeNav}
                >
                  {language === "ar" ? "منتجاتنا" : "Products"}
                </Link>
              </li>
              <li>
                <Link className={desktopLinkClass} to="/our-story" onClick={closeNav}>
                  {language === "ar" ? "قصتنا" : "Our story"}
                </Link>
              </li>
              <li>
                <Link className={desktopLinkClass} to="/gallery" onClick={closeNav}>
                  {language === "ar" ? "المعرض" : "Gallery"}
                </Link>
              </li>
              <li>
                <Link className={desktopLinkClass} to="/track-order" onClick={closeNav}>
                  {language === "ar" ? "تتبع طلبك" : "Track order"}
                </Link>
              </li>
            </ul>

            {/* Centered Brand Logo */}
            <div className="lg:col-span-2 flex lg:justify-center">{logo}</div>

            {/* Desktop Right/End Search + Actions */}
            <div className="lg:col-span-5 flex items-center justify-end gap-3">
              <form onSubmit={handleSearch} className="relative w-44 xl:w-52">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={language === "ar" ? "ابحث عن..." : "Search..."}
                  className="w-full rounded-full bg-[#FFFDF7] border border-[#E8A317]/70 py-2 ps-9 pe-3 text-sm font-semibold text-[#1F4D2B] placeholder:text-[#6B1B2A]/80 focus:outline-none focus:border-[#6B1B2A]"
                />
                <button
                  type="submit"
                  aria-label={language === "ar" ? "بحث" : "Search"}
                  className="absolute inset-y-0 start-3 flex items-center text-[#6B1B2A]"
                >
                  <i className="fas fa-search text-sm"></i>
                </button>
              </form>

              <LanguageSelector setLanguage={setLanguage} hoverClass="" />

              {SHOP && (
                <Link
                  className="relative inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#FBF1D9] bg-[#6B1B2A] hover:bg-[#1F4D2B] border border-[#E8A317]/70 rounded-xl transition-colors duration-200 shadow-sm whitespace-nowrap"
                  to="/cart"
                  onClick={closeNav}
                  aria-label={language === "ar" ? "سلة التسوق" : "Cart"}
                >
                  <i className="fas fa-shopping-bag text-sm text-[#E8A317]"></i>
                  <span>{language === "ar" ? "السلة" : "Cart"}</span>
                  {cartItemsCount > 0 && (
                    <span className="bg-[#E8A317] text-[#1F4D2B] text-xs font-bold min-w-[1.35rem] h-5 px-1 inline-flex justify-center items-center rounded-full">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu: floating dropdown card under the toggle (phone only) */}
      <div
        aria-hidden={!isOpen}
        onClick={closeNav}
        className={`fixed inset-0 z-40 lg:hidden ${isOpen ? "" : "pointer-events-none"}`}
      />
      <div
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed inset-x-3 top-[74px] z-50 origin-top-right rounded-[22px] border border-[#E8A317]/35 bg-[#FFFDF7] p-2.5 shadow-[0_24px_50px_-12px_rgba(20,48,30,0.45)] transition-all duration-[380ms] ease-[cubic-bezier(0.22,1.36,0.36,1)] motion-reduce:transition-none lg:hidden ${
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-2 scale-[0.92] opacity-0"
        }`}
      >
        <div>
          <form onSubmit={handleSearch} className="relative mb-1.5">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? "ابحث عن منتج..." : "Search products..."}
              className="h-11 w-full rounded-2xl border border-[#E8A317]/30 bg-[#FBF1D9]/60 ps-10 pe-3.5 text-sm font-semibold text-[#1F4D2B] placeholder:text-[#1F4D2B]/45 focus:border-[#E8A317] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={isAr ? "بحث" : "Search"}
              className="absolute inset-y-0 start-3.5 flex items-center text-[#C98A0A]"
            >
              <i className="fas fa-search text-sm"></i>
            </button>
          </form>

          <nav>
            <ul>
              {mobileNavItems.map((item, index) => {
                const active =
                  item.to === "/"
                    ? location.pathname === "/"
                    : !item.to.includes("#") && location.pathname.startsWith(item.to);
                const row = (
                  <span
                    className={`flex h-[50px] items-center gap-3 rounded-2xl px-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      active ? "bg-[#1F4D2B] text-[#FBF1D9]" : "text-[#1F4D2B] active:bg-[#FBF1D9]"
                    } ${isOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
                    style={{ transitionDelay: isOpen ? `${60 + index * 45}ms` : "0ms" }}
                  >
                    <span
                      className={`flex w-7 shrink-0 items-center justify-center text-[17px] ${
                        active ? "text-[#E8A317]" : "text-[#6B1B2A]"
                      }`}
                    >
                      <i className={`fas ${item.icon}`}></i>
                    </span>
                    <span className="flex-1 text-[16px] font-extrabold">{isAr ? item.ar : item.en}</span>
                  </span>
                );
                return (
                  <li key={item.to}>
                    {item.to.includes("#") ? (
                      <a href={item.to} onClick={closeNav} className="block">
                        {row}
                      </a>
                    ) : (
                      <Link to={item.to} onClick={closeNav} className="block">
                        {row}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <button
            type="button"
            onClick={() => {
              setLanguage(isAr ? "en" : "ar");
              closeNav();
            }}
            className="mt-1.5 flex h-[50px] w-full items-center gap-3 rounded-2xl border-t border-[#E8A317]/25 px-3 text-[#1F4D2B] active:bg-[#FBF1D9]"
          >
            <span className="flex w-7 shrink-0 items-center justify-center text-[17px] text-[#6B1B2A]">
              <i className="fas fa-globe"></i>
            </span>
            <span className="flex-1 text-start text-[16px] font-extrabold">
              {isAr ? "English" : "العربية"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

function CustomLink({ to, children, ...props }: CustomLinkProps) {
  const resolvedPath = useResolvedPath(to);
  const isActive = useMatch({ path: resolvedPath.pathname, end: true });

  return (
    <Link to={to} className={isActive ? "active" : ""} {...props}>
      {children}
    </Link>
  );
}
