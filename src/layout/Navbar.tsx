import { useState, useContext, useEffect } from "react";
import { Link, useMatch, useNavigate, useResolvedPath } from "react-router-dom";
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

  const toggleSideNav = () => {
    setIsOpen(!isOpen);
  };

  const closeNav = () => setIsOpen(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      trackEvent({
        eventName: "search_performed",
        path: "/",
        metadata: { query: q.slice(0, 80) },
      });
    }
    navigate(q ? `/?q=${encodeURIComponent(q)}#featured-products` : "/#featured-products");
    setTimeout(() => {
      document.getElementById("featured-products")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
    closeNav();
  };

  const desktopLinkClass =
    "text-[15px] xl:text-base font-bold text-[#1F4D2B] bg-transparent transition-colors duration-200 hover:text-[#6B1B2A] whitespace-nowrap";

  const mobileLinkClass =
    "block px-6 py-4 text-lg font-bold text-[#1F4D2B] border-b border-[#E8A317]/35";

  const logo = (
    <Link to="/" onClick={closeNav} className="flex items-center group shrink-0">
      <img
        className="h-12 sm:h-16 w-auto object-contain transition-transform duration-200 group-hover:scale-105 drop-shadow-sm"
        src="gad-honey-logo.png"
        alt="Gad Honey - عسل جاد"
      />
    </Link>
  );

  return (
    <header className="sticky top-0 w-full z-50">
      {/* Main Sticky Navigation Bar — centered logo on desktop like roquia.com */}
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
                  className="relative inline-flex items-center justify-center w-10 h-10 text-[#FBF1D9] bg-[#6B1B2A] border border-[#E8A317]/60 rounded-xl shrink-0"
                >
                  <i className="fas fa-shopping-bag text-sm text-[#E8A317]"></i>
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-[#E8A317] text-[#1F4D2B] text-[10px] font-bold min-w-[1.15rem] h-[1.15rem] px-1 inline-flex justify-center items-center rounded-full">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
              )}
              <LanguageSelector setLanguage={setLanguage} hoverClass="" />
            </div>

            {/* Mobile Center: Brand Logo */}
            <div className="justify-self-center">{logo}</div>

            {/* Mobile Right: Sidebar Toggle Button */}
            <div className="justify-self-end flex items-center">
              <button
                className="inline-flex items-center justify-center w-10 h-10 text-[#1F4D2B] bg-[#FFFDF7] border border-[#E8A317]/50 hover:bg-[#6B1B2A] hover:text-[#FBF1D9] rounded-xl transition-colors"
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
                <i className={`fa ${isOpen ? "fa-times" : "fa-bars"} text-lg`}></i>
              </button>
            </div>
          </div>

          {/* Desktop Bar (lg+): Unchanged */}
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
                  to="/tuotteemme"
                  onClick={closeNav}
                >
                  {language === "ar" ? "منتجاتنا" : "Products"}
                </Link>
              </li>
              <li>
                <Link className={desktopLinkClass} to="/tarinamme" onClick={closeNav}>
                  {language === "ar" ? "قصتنا" : "Our story"}
                </Link>
              </li>
              <li>
                <Link className={desktopLinkClass} to="/galleria" onClick={closeNav}>
                  {language === "ar" ? "المعرض" : "Gallery"}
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

      {/* Mobile drawer (slides from right where toggle button sits) */}
      <div
        aria-hidden={!isOpen}
        className={`lg:hidden fixed inset-x-0 bottom-0 top-[69px] sm:top-[85px] z-50 bg-[#FBF1D9] transition-all duration-300 ease-out overflow-y-auto ${
          isOpen
            ? "translate-x-0 opacity-100 visible pointer-events-auto"
            : "translate-x-full opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="p-4 border-b border-[#E8A317]/25">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === "ar" ? "ابحث عن منتج..." : "Search products..."}
              className="w-full rounded-xl bg-[#FFFDF7] border border-[#E8A317]/50 py-2.5 ps-10 pe-4 text-sm text-[#1F4D2B] placeholder:text-[#6B1B2A]/60 focus:outline-none focus:border-[#6B1B2A]"
            />
            <button
              type="submit"
              aria-label={language === "ar" ? "بحث" : "Search"}
              className="absolute inset-y-0 start-3.5 flex items-center text-[#6B1B2A]"
            >
              <i className="fas fa-search text-sm"></i>
            </button>
          </form>
        </div>

        <ul className="pt-2 pb-8 overflow-auto h-full">
          <li>
            <Link className={mobileLinkClass} to="/" onClick={closeNav}>
              {language === "ar" ? "الرئيسية" : "Home"}
            </Link>
          </li>
          <li>
            <a
              className={mobileLinkClass}
              href="/#featured-products"
              onClick={closeNav}
            >
              {language === "ar" ? "العروض" : "Offers"}
            </a>
          </li>
          <li>
            <Link
              className={mobileLinkClass}
              to="/tuotteemme"
              onClick={closeNav}
            >
              {language === "ar" ? "منتجاتنا" : "Products"}
            </Link>
          </li>
          <li>
            <Link
              className={mobileLinkClass}
              to="/tarinamme"
              onClick={closeNav}
            >
              {language === "ar" ? "قصتنا" : "Our story"}
            </Link>
          </li>
          <li>
            <Link
              className={mobileLinkClass}
              to="/galleria"
              onClick={closeNav}
            >
              {language === "ar" ? "المعرض" : "Gallery"}
            </Link>
          </li>
          {SHOP && (
            <li className="px-6 pt-5">
              <Link
                to="/cart"
                onClick={closeNav}
                className="btn-primary w-full justify-center"
              >
                <i className="fas fa-shopping-bag"></i>
                <span>
                  {language === "ar" ? "سلة التسوق" : "Shopping Cart"}
                  {cartItemsCount > 0 ? ` (${cartItemsCount})` : ""}
                </span>
              </Link>
            </li>
          )}
        </ul>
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
