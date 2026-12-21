import React, { useContext, useEffect, useState } from "react";
import { LanguageContext } from "../components/LanguageContext";
import { CartContext } from "../components/CartContext";
import { Link, useSearchParams } from "react-router-dom";
import {
  fetchPublicReviews,
  fetchStoreProducts,
  PublicReviewItem,
  resolveProductImageUrl,
} from "../api/storeApi";
import { trackEvent } from "../lib/analytics";
import FeedbackWidget from "../components/FeedbackWidget";

type BenefitTab = "all" | "daily" | "immunity" | "gifts" | "raw";

interface StoreProduct {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descAr: string;
  descEn: string;
  priceAr?: string;
  priceEn?: string;
  priceCents?: number;
  badgeAr: string;
  badgeEn: string;
  badgeTone: "emerald" | "gold" | "dark";
  image: string;
  images?: string[];
  categories: Exclude<BenefitTab, "all">[];
  highlightsAr: string[];
  highlightsEn: string[];
}

interface HeroSlide {
  id: string;
  image: string;
  layout: "center" | "right";
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  ctaAr: string;
  ctaEn: string;
  href: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    image: "hero-banner-2.jpg",
    layout: "center",
    tagAr: "عسل جاد • من منحلنا لبيتك",
    tagEn: "Gad Honey • From Our Apiary to Your Home",
    titleAr: "عسل جاد الطبيعي",
    titleEn: "Pure Gad Honey",
    subtitleAr: "طبيعي • خام • غير مسخن — نكهة نقية من قلب الطبيعة",
    subtitleEn: "Natural • Raw • Unheated — Pure taste from the heart of nature",
    ctaAr: "تسوّق الآن",
    ctaEn: "Shop Now",
    href: "#featured-products",
  },
  {
    id: "slide-2",
    image: "hero-banner-3.jpg",
    layout: "right",
    tagAr: "عسل خام 100% من المنحل",
    tagEn: "100% Raw Apiary Harvest",
    titleAr: "من منحلنا لبيتك مباشرة",
    titleEn: "Straight From Our Hives to You",
    subtitleAr: "غير مسخن أو مبستر — محفوظ بكامل إنزيماته وفوائده الغذائية",
    subtitleEn: "Never heated or pasteurized — full natural enzymes preserved",
    ctaAr: "تصفح المنتجات",
    ctaEn: "Browse Products",
    href: "/tuotteemme",
  },
  {
    id: "slide-3",
    image: "hero-banner-1.jpg",
    layout: "right",
    tagAr: "جودة مضمونة والدفع عند الاستلام",
    tagEn: "Guaranteed Quality & Cash on Delivery",
    titleAr: "تشكيلة متنوعة لجميع الاستخدامات",
    titleEn: "Authentic Honey & Natural Bee Products",
    subtitleAr: "اختر ما يناسبك مع تغليف محكم وتوصيل سريع لجميع محافظات مصر",
    subtitleEn: "Carefully packed jars with fast delivery across Egypt",
    ctaAr: "عرض السلة",
    ctaEn: "View Cart",
    href: "/cart",
  },
];

/** Cleans product-card labels without adding ellipsis dots. */
function compactProductTitle(title: string) {
  const simplified = title
    .replace(/\s*\([^)]*\)/g, "")
    .split(/[—–]/)[0]
    .trim();
  return (simplified || title).replace(/\s+/g, " ").trim();
}

export default function Home() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const { dispatch } = useContext(CartContext);
  const isAr = language === "ar";

  const [catalog, setCatalog] = useState<StoreProduct[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  const [activeSlide, setActiveSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [productPage, setProductPage] = useState(0);
  const [row1Page, setRow1Page] = useState(0);
  const [row2Page, setRow2Page] = useState(0);
  const [rowScrollTurn, setRowScrollTurn] = useState<0 | 1>(0);
  const [productCarouselPaused, setProductCarouselPaused] = useState(false);
  const [productTouchStartX, setProductTouchStartX] = useState<number | null>(null);
  const [isDesktopGrid, setIsDesktopGrid] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [showAllBenefit, setShowAllBenefit] = useState(false);
  const [benefitMobileIdx, setBenefitMobileIdx] = useState(0);
  const [benefitPaused, setBenefitPaused] = useState(false);
  const [benefitTouchStartX, setBenefitTouchStartX] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<BenefitTab>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(
    null
  );
  const [quickViewImage, setQuickViewImage] = useState<string>("");
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);

  // Sync homepage product catalog & real customer reviews with Admin API
  useEffect(() => {
    let mounted = true;
    setLoadingCatalog(true);
    fetchStoreProducts().then((remote) => {
      if (!mounted) return;
      if (remote && Array.isArray(remote)) {
        const mapped: StoreProduct[] = remote
          .filter((p) => p.active !== false)
          .map((p) => {
            const mainImg = resolveProductImageUrl(p.image);
            const gallery = Array.from(
              new Set(
                [mainImg, ...(p.images || []).map(resolveProductImageUrl)].filter(
                  Boolean
                )
              )
            );
            return {
              id: String(p.id),
              titleAr: p.titleAr,
              titleEn: p.titleEn || p.titleAr,
              subtitleAr: p.subtitleAr,
              subtitleEn: p.subtitleEn || p.subtitleAr,
              descAr: p.descAr,
              descEn: p.descEn || p.descAr,
              priceAr: `${p.priceEgp} ج.م`,
              priceEn: `${p.priceEgp} EGP`,
              priceCents: Number(p.priceEgp || 0) * 100,
              badgeAr: p.badgeAr || "",
              badgeEn: p.badgeEn || p.badgeAr || "",
              badgeTone: "emerald",
              image: mainImg,
              images: gallery,
              categories: p.categories?.length ? p.categories : ["daily"],
              highlightsAr:
                Array.isArray(p.highlightsAr) && p.highlightsAr.length > 0
                  ? p.highlightsAr
                  : ["عسل طبيعي 100%", "خام غير مسخن", "من مناحل عسل جاد"],
              highlightsEn:
                Array.isArray(p.highlightsEn) && p.highlightsEn.length > 0
                  ? p.highlightsEn
                  : ["100% Pure Honey", "Raw & Unheated", "From Gad Honey apiaries"],
            };
          });
        setCatalog(mapped);
      } else {
        setCatalog([]);
      }
      setLoadingCatalog(false);
    });

    fetchPublicReviews().then((list) => {
      if (mounted) setReviews(list);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const openQuickView = (product: StoreProduct, source: string) => {
    setQuickViewProduct(product);
    setQuickViewImage(product.image || product.images?.[0] || "");
    trackEvent({
      eventName: "product_view",
      path: "/",
      productId: product.id,
      productCategory: product.categories?.[0],
      metadata: { source },
    });
  };

  const handleSelectTab = (tabId: BenefitTab) => {
    setActiveTab(tabId);
    setShowAllBenefit(false);
    setBenefitMobileIdx(0);
    trackEvent({
      eventName: "benefit_tab_selected",
      path: "/",
      productCategory: tabId,
      metadata: { tabId },
    });
  };

  const handleAddToCart = (product: StoreProduct, source = "home") => {
    const title = isAr ? product.titleAr : product.titleEn;
    dispatch({
      type: "ADD",
      item: {
        id: product.id,
        name: title,
        price: product.priceCents ?? 24000,
        image: product.image,
        alt: title,
      },
    });
    trackEvent({
      eventName: "add_to_cart",
      path: "/",
      productId: product.id,
      productCategory: product.categories?.[0],
      metadata: {
        quantity: 1,
        priceEgp: Math.round((product.priceCents ?? 24000) / 100),
        source,
      },
    });
    setAddedToast(title);
  };

  useEffect(() => {
    if (!addedToast) return;
    const t = setTimeout(() => setAddedToast(null), 3500);
    return () => clearTimeout(t);
  }, [addedToast]);

  // Auto-advance contained hero slider every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [activeSlide]);

  const nextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    setTouchStartX(null);
  };

  const tabs: { id: BenefitTab; labelAr: string; labelEn: string; icon: string }[] = [
    { id: "all", labelAr: "الكل", labelEn: "All Products", icon: "fa-th-large" },
    { id: "daily", labelAr: "الاستخدام اليومي", labelEn: "Daily Use", icon: "fa-sun" },
    { id: "immunity", labelAr: "دعم المناعة", labelEn: "Immunity Support", icon: "fa-heartbeat" },
    { id: "gifts", labelAr: "هدايا ومناسبات", labelEn: "Gifts", icon: "fa-gift" },
    { id: "raw", labelAr: "منتجات النحل الخام", labelEn: "Raw Bee Products", icon: "fa-leaf" },
  ];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const updateLayout = () => {
      setIsDesktopGrid(mq.matches);
    };
    updateLayout();
    mq.addEventListener("change", updateLayout);
    window.addEventListener("resize", updateLayout);
    return () => {
      mq.removeEventListener("change", updateLayout);
      window.removeEventListener("resize", updateLayout);
    };
  }, []);

  // Mobile pages (6 cards per slide: 2 columns x 3 rows)
  const mobilePages = React.useMemo(() => {
    const pages: StoreProduct[][] = [];
    for (let i = 0; i < catalog.length; i += 6) {
      pages.push(catalog.slice(i, i + 6));
    }
    return pages;
  }, [catalog]);

  // Desktop independent 2 rows (Row 1 scrolls first, then Row 2 scrolls on the next turn)
  const { row1Pages, row2Pages } = React.useMemo(() => {
    const mid = Math.ceil(catalog.length / 2);
    const firstHalf = catalog.slice(0, mid);
    const secondHalf = catalog.slice(mid);
    const chunk4 = (arr: StoreProduct[]) => {
      const out: StoreProduct[][] = [];
      for (let i = 0; i < arr.length; i += 4) {
        out.push(arr.slice(i, i + 4));
      }
      return out;
    };
    return {
      row1Pages: chunk4(firstHalf),
      row2Pages: chunk4(secondHalf),
    };
  }, [catalog]);

  useEffect(() => {
    if (productPage >= mobilePages.length && mobilePages.length > 0) {
      setProductPage(0);
    }
  }, [productPage, mobilePages.length]);

  useEffect(() => {
    if (row1Page >= row1Pages.length && row1Pages.length > 0) {
      setRow1Page(0);
    }
    if (row2Page >= row2Pages.length && row2Pages.length > 0) {
      setRow2Page(0);
    }
  }, [row1Page, row2Page, row1Pages.length, row2Pages.length]);

  // Alternating auto-scroll: Row 1 scrolls first, then Row 2 in the next turn
  useEffect(() => {
    if (query || productCarouselPaused || quickViewProduct) {
      return;
    }
    if (isDesktopGrid) {
      if (row1Pages.length <= 1 && row2Pages.length <= 1) return;
      const timer = setInterval(() => {
        if (rowScrollTurn === 0 && row1Pages.length > 1) {
          setRow1Page((prev) => (prev + 1) % row1Pages.length);
          setRowScrollTurn(1);
        } else if (row2Pages.length > 1) {
          setRow2Page((prev) => (prev + 1) % row2Pages.length);
          setRowScrollTurn(0);
        } else if (row1Pages.length > 1) {
          setRow1Page((prev) => (prev + 1) % row1Pages.length);
        }
      }, 5000);
      return () => clearInterval(timer);
    } else {
      if (mobilePages.length <= 1) return;
      const timer = setInterval(() => {
        setProductPage((prev) => (prev + 1) % mobilePages.length);
      }, 10000);
      return () => clearInterval(timer);
    }
  }, [
    query,
    productCarouselPaused,
    quickViewProduct,
    isDesktopGrid,
    rowScrollTurn,
    row1Pages.length,
    row2Pages.length,
    mobilePages.length,
    productPage,
  ]);

  const nextProductPage = () => {
    if (mobilePages.length <= 1) return;
    setProductPage((prev) => (prev + 1) % mobilePages.length);
  };

  const prevProductPage = () => {
    if (mobilePages.length <= 1) return;
    setProductPage(
      (prev) => (prev - 1 + mobilePages.length) % mobilePages.length
    );
  };

  const handleProductTouchStart = (e: React.TouchEvent) => {
    setProductTouchStartX(e.touches[0].clientX);
  };

  const handleProductTouchEnd = (e: React.TouchEvent) => {
    if (productTouchStartX === null) return;
    const diff = productTouchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextProductPage();
      else prevProductPage();
    }
    setProductTouchStartX(null);
  };

  const featuredProducts = query
    ? catalog.filter(
      (p) =>
        p.titleAr.toLowerCase().includes(query) ||
        p.titleEn.toLowerCase().includes(query) ||
        p.subtitleAr.toLowerCase().includes(query) ||
        p.subtitleEn.toLowerCase().includes(query) ||
        p.descAr.toLowerCase().includes(query) ||
        p.descEn.toLowerCase().includes(query)
    )
    : catalog;

  const filteredProducts =
    activeTab === "all"
      ? catalog
      : catalog.filter((p) => p.categories.includes(activeTab));

  const visibleBenefitProducts = showAllBenefit
    ? filteredProducts
    : filteredProducts.slice(0, 6);

  useEffect(() => {
    if (benefitMobileIdx >= filteredProducts.length && filteredProducts.length > 0) {
      setBenefitMobileIdx(0);
    }
  }, [benefitMobileIdx, filteredProducts.length]);

  // Mobile-only Shop by Benefit peek-carousel (scrolls every 3 seconds)
  useEffect(() => {
    if (
      isDesktopGrid ||
      benefitPaused ||
      quickViewProduct ||
      filteredProducts.length <= 1
    ) {
      return;
    }
    const timer = setInterval(() => {
      setBenefitMobileIdx((prev) => (prev + 1) % filteredProducts.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [isDesktopGrid, benefitPaused, quickViewProduct, filteredProducts.length, benefitMobileIdx]);

  const handleBenefitTouchStart = (e: React.TouchEvent) => {
    setBenefitPaused(true);
    setBenefitTouchStartX(e.touches[0].clientX);
  };

  const handleBenefitTouchEnd = (e: React.TouchEvent) => {
    if (benefitTouchStartX !== null && filteredProducts.length > 1) {
      const diff = benefitTouchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 35) {
        const goNext = isAr ? diff < 0 : diff > 0;
        if (goNext) {
          setBenefitMobileIdx((prev) => (prev + 1) % filteredProducts.length);
        } else {
          setBenefitMobileIdx(
            (prev) => (prev - 1 + filteredProducts.length) % filteredProducts.length
          );
        }
      }
    }
    setBenefitTouchStartX(null);
    setBenefitPaused(false);
  };

  useEffect(() => {
    if (!query) return;
    trackEvent({
      eventName: "search_performed",
      path: "/",
      metadata: {
        query: query.slice(0, 80),
        resultsCount: featuredProducts.length,
      },
    });
  }, [query, featuredProducts.length]);

  const badgeStyle = (_tone?: StoreProduct["badgeTone"]) =>
    "bg-[#1F4D2B] text-[#FBF1D9] border border-[#E8A317]/60";

  return (
    <main className="bg-[#FBF1D9]">
      {/* 1. Contained Auto-Sliding Hero Banner (not full-screen width) */}
      <section className="page-shell pt-3 sm:pt-7 pb-3 sm:pb-4">
        <div
          dir="ltr"
          onTouchStart={handleHeroTouchStart}
          onTouchEnd={handleHeroTouchEnd}
          className="group relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#E8A317]/60 shadow-xl bg-[#1F4D2B] h-[205px] sm:h-[380px] lg:h-[430px]"
        >
          {/* Horizontal Sliding Track */}
          <div
            className="flex h-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeSlide;
              return (
                <div
                  key={slide.id}
                  dir="ltr"
                  className="relative w-full h-full shrink-0"
                  aria-hidden={!isActive}
                >
                  <img
                    src={slide.image}
                    alt={isAr ? slide.titleAr : slide.titleEn}
                    className="w-full h-full object-cover"
                  />
                  {/* Editorial gradient overlay keeping jars on the left crisp */}
                  <div
                    className={`absolute inset-0 ${slide.layout === "center"
                      ? "bg-gradient-to-r from-black/25 via-black/45 to-black/20"
                      : "bg-gradient-to-r from-black/15 via-black/45 to-[#1F4D2B]/85"
                      }`}
                  />

                  {/* Slide Content positioned in open area */}
                  <div
                    className={`relative h-full flex items-center px-6 sm:px-14 lg:px-16 ${slide.layout === "center"
                      ? "justify-center text-center"
                      : "justify-end"
                      }`}
                  >
                    <div
                      dir={isAr ? "rtl" : "ltr"}
                      className={`max-w-lg ${slide.layout === "center"
                        ? "bg-black/30 backdrop-blur-[2px] rounded-2xl px-6 py-5 sm:px-8 sm:py-6 border border-[#E8A317]/30"
                        : isAr
                          ? "text-right"
                          : "text-left"
                        }`}
                    >
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#6B1B2A]/90 border border-[#E8A317]/70 px-3.5 py-1 text-[11px] sm:text-xs font-bold text-[#FBF1D9] mb-3">
                        <span className="w-2 h-2 rounded-full bg-[#E8A317]"></span>
                        <span>{isAr ? slide.tagAr : slide.tagEn}</span>
                      </span>

                      <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-[#FBF1D9] leading-tight drop-shadow-sm">
                        {isAr ? slide.titleAr : slide.titleEn}
                      </h1>

                      <p className="mt-2 sm:mt-3 text-xs sm:text-base text-[#FBF1D9]/95 leading-relaxed">
                        {isAr ? slide.subtitleAr : slide.subtitleEn}
                      </p>

                      <div
                        className={`mt-4 sm:mt-6 flex flex-wrap gap-3 ${slide.layout === "center" ? "justify-center" : ""
                          }`}
                      >
                        {slide.href.startsWith("#") ? (
                          <a
                            href={slide.href}
                            className="btn-primary px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm shadow-lg"
                          >
                            <span>{isAr ? slide.ctaAr : slide.ctaEn}</span>
                            <i
                              className={`fas ${isAr ? "fa-arrow-left" : "fa-arrow-right"
                                } text-xs`}
                            ></i>
                          </a>
                        ) : (
                          <Link
                            to={slide.href}
                            className="btn-primary px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm shadow-lg"
                          >
                            <span>{isAr ? slide.ctaAr : slide.ctaEn}</span>
                            <i
                              className={`fas ${isAr ? "fa-arrow-left" : "fa-arrow-right"
                                } text-xs`}
                            ></i>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Prev / Next Arrows */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label={isAr ? "الشريحة السابقة" : "Previous slide"}
            className="flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FBF1D9]/90 hover:bg-[#E8A317] text-[#1F4D2B] items-center justify-center shadow-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300"
          >
            <i className="fas fa-chevron-left text-sm"></i>
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={isAr ? "الشريحة التالية" : "Next slide"}
            className="flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FBF1D9]/90 hover:bg-[#E8A317] text-[#1F4D2B] items-center justify-center shadow-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300"
          >
            <i className="fas fa-chevron-right text-sm"></i>
          </button>
        </div>
      </section>

      {/* 2. Featured Products & Offers Section */}
      <section id="featured-products" className="page-shell pt-6 pb-5 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10 px-2 sm:px-0">
          <h2 className="section-heading [text-wrap:balance]">
            {isAr ? "العروض والمنتجات المميزة" : "Featured Products & Offers"}
          </h2>
          <p className="mt-2 text-[#1F4D2B] font-semibold text-[13px] sm:text-lg leading-relaxed [text-wrap:balance]">
            {isAr
              ? "اختر منتجاتك المفضلة وأضفها مباشرة إلى سلة التسوق"
              : "Curated selections from our small apiary — add directly to your cart"}
          </p>

          {query && (
            <div className="mt-5 inline-flex items-center gap-2 bg-[#FFFDF7] border border-[#E8A317]/60 rounded-full px-4 py-1.5 text-xs font-bold text-[#6B1B2A]">
              <span>
                {isAr ? `نتائج البحث عن: "${query}"` : `Search results for: "${query}"`}
              </span>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-[#1F4D2B] hover:text-[#6B1B2A] underline"
              >
                {isAr ? "مسح" : "Clear"}
              </button>
            </div>
          )}
        </div>

        {loadingCatalog ? (
          <div className="text-center py-12 bg-[#FFFDF7] border border-[#E8A317]/40 rounded-2xl">
            <p className="text-[#1F4D2B] font-semibold">
              {isAr ? "جاري تحميل المنتجات..." : "Loading products..."}
            </p>
          </div>
        ) : catalog.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#FFFDF7] border border-[#E8A317]/45 rounded-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#1F4D2B] text-[#E8A317] flex items-center justify-center mx-auto mb-3 text-xl">
              <i className="fas fa-leaf"></i>
            </div>
            <p className="text-[#1F4D2B] font-bold text-lg">
              {isAr
                ? "تشكيلة الموسم الجديد قيد التجهيز"
                : "New Harvest Coming Soon"}
            </p>
            <p className="text-sm font-medium text-[#6B1B2A] mt-1 max-w-md mx-auto">
              {isAr
                ? "نعمل حالياً على تجهيز دفعة جديدة من عسل جاد الطبيعي الخام، ترقبوا توفر المنتجات قريباً."
                : "We are currently preparing a fresh batch of pure raw Gad Honey. Check back soon for available jars."}
            </p>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-12 bg-[#FFFDF7] border border-[#E8A317]/40 rounded-2xl">
            <p className="text-[#1F4D2B] font-semibold">
              {isAr
                ? "لم يتم العثور على منتجات مطابقة لبحثك."
                : "No products matched your search."}
            </p>
          </div>
        ) : query ? (
          <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {featuredProducts.map((product, idx) => (
              <article
                key={product.id}
                style={{ animationDelay: `${Math.min(idx, 7) * 60}ms` }}
                className="product-surface flex flex-col group animate-product-reveal"
              >
                <div
                  className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FBF8EF] cursor-pointer"
                  onClick={() => openQuickView(product, "home_search")}
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={isAr ? product.titleAr : product.titleEn}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                      <i className="fas fa-image text-2xl"></i>
                    </div>
                  )}
                  {(isAr ? product.badgeAr : product.badgeEn) && (
                    <span
                      className={`absolute top-2 start-2 text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full shadow-sm ${badgeStyle(
                        product.badgeTone
                      )}`}
                    >
                      {isAr ? product.badgeAr : product.badgeEn}
                    </span>
                  )}
                </div>

                <div className="p-2.5 sm:p-4 flex flex-col flex-grow">
                  <h3
                    title={isAr ? product.titleAr : product.titleEn}
                    className="font-display text-[14px] sm:text-[17px] font-bold text-[#1F4D2B] leading-snug min-h-[2.45rem] sm:min-h-[3rem]"
                  >
                    {compactProductTitle(isAr ? product.titleAr : product.titleEn)}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[#6B1B2A] mt-1 mb-2">
                    {isAr ? product.subtitleAr : product.subtitleEn}
                  </p>

                  <div className="mt-auto pt-2.5 border-t border-[#E8A317]/30 flex items-center justify-between gap-1.5">
                    <span className="font-display text-sm sm:text-lg font-bold text-[#6B1B2A] whitespace-nowrap">
                      {isAr ? product.priceAr : product.priceEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product, "home_search")}
                      aria-label={isAr ? "أضف للسلة" : "Add to Cart"}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-[#E8A317] hover:bg-[#6B1B2A] text-[#1F4D2B] hover:text-[#FBF1D9] text-[11px] sm:text-xs font-bold transition-colors shrink-0"
                    >
                      <i className="fas fa-cart-plus"></i>
                      <span className="sm:hidden">{isAr ? "أضف" : "Add"}</span>
                      <span className="hidden sm:inline">{isAr ? "أضف للسلة" : "Add to Cart"}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div
            onMouseEnter={() => setProductCarouselPaused(true)}
            onMouseLeave={() => setProductCarouselPaused(false)}
            className="max-w-5xl mx-auto space-y-3 sm:space-y-5 relative"
          >
            {isDesktopGrid ? (
              /* Desktop: 2 Independent Horizontal Rows scrolling alternately (Row 1 first, then Row 2) */
              <div className="space-y-4">
                {[
                  {
                    rowKey: "row1",
                    pages: row1Pages,
                    activeIdx: row1Page,
                    setIdx: setRow1Page,
                  },
                  {
                    rowKey: "row2",
                    pages: row2Pages,
                    activeIdx: row2Page,
                    setIdx: setRow2Page,
                  },
                ]
                  .filter((r) => r.pages.length > 0)
                  .map((row) => (
                    <div
                      key={row.rowKey}
                      data-product-row={row.rowKey}
                      dir="ltr"
                      className="group/row relative overflow-hidden py-1"
                    >
                      {row.pages.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              row.setIdx(
                                (prev) =>
                                  (prev - 1 + row.pages.length) % row.pages.length
                              )
                            }
                            aria-label={`${isAr ? "السابق" : "Previous"} (${row.rowKey})`}
                            className="flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#FBF1D9]/95 border border-[#E8A317]/70 hover:bg-[#1F4D2B] hover:text-[#FBF1D9] text-[#1F4D2B] items-center justify-center shadow-lg opacity-0 pointer-events-none group-hover/row:opacity-100 group-hover/row:pointer-events-auto transition-all duration-300"
                          >
                            <i className="fas fa-chevron-left text-xs"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              row.setIdx((prev) => (prev + 1) % row.pages.length)
                            }
                            aria-label={`${isAr ? "التالي" : "Next"} (${row.rowKey})`}
                            className="flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#FBF1D9]/95 border border-[#E8A317]/70 hover:bg-[#1F4D2B] hover:text-[#FBF1D9] text-[#1F4D2B] items-center justify-center shadow-lg opacity-0 pointer-events-none group-hover/row:opacity-100 group-hover/row:pointer-events-auto transition-all duration-300"
                          >
                            <i className="fas fa-chevron-right text-xs"></i>
                          </button>
                        </>
                      )}

                      <div
                        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ transform: `translateX(-${row.activeIdx * 100}%)` }}
                      >
                        {row.pages.map((pageItems, pIdx) => {
                          const isActivePage = pIdx === row.activeIdx;
                          return (
                            <div
                              key={`${row.rowKey}-page-${pIdx}`}
                              dir={isAr ? "rtl" : "ltr"}
                              className="w-full shrink-0 grid grid-cols-4 gap-4 px-0.5"
                              aria-hidden={!isActivePage}
                            >
                              {pageItems.map((product, cardIdx) => (
                                <article
                                  key={
                                    isActivePage
                                      ? `${product.id}-active-${row.rowKey}-${row.activeIdx}`
                                      : product.id
                                  }
                                  style={
                                    isActivePage
                                      ? { animationDelay: `${cardIdx * 70}ms` }
                                      : undefined
                                  }
                                  className={`product-surface flex flex-col group hover:-translate-y-1 ${isActivePage ? "animate-product-reveal" : "opacity-85"
                                    }`}
                                >
                                  <div
                                    className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FBF8EF] cursor-pointer"
                                    onClick={() => openQuickView(product, "home_featured")}
                                  >
                                    {product.image ? (
                                      <img
                                        src={product.image}
                                        alt={isAr ? product.titleAr : product.titleEn}
                                        loading="lazy"
                                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                                        <i className="fas fa-image text-2xl"></i>
                                      </div>
                                    )}
                                    {(isAr ? product.badgeAr : product.badgeEn) && (
                                      <span
                                        className={`absolute top-2 start-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-sm ${badgeStyle(
                                          product.badgeTone
                                        )}`}
                                      >
                                        {isAr ? product.badgeAr : product.badgeEn}
                                      </span>
                                    )}
                                    <div className="hidden lg:flex items-center gap-1.5 absolute top-2 end-2 z-10 opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 group/eye">
                                      <span className="pointer-events-none opacity-0 translate-x-1 group-hover/eye:opacity-100 group-hover/eye:translate-x-0 transition-all duration-200 bg-[#181818]/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap shadow-md">
                                        {isAr ? "عرض سريع" : "Quick View"}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          openQuickView(product, "home_featured_btn");
                                        }}
                                        aria-label={isAr ? "عرض سريع" : "Quick View"}
                                        title={isAr ? "عرض سريع" : "Quick View"}
                                        className="w-9 h-9 rounded-full bg-[#181818]/90 hover:bg-[#6B1B2A] text-white border border-white/20 flex items-center justify-center shadow-lg transition-colors"
                                      >
                                        <i className="far fa-eye text-sm"></i>
                                      </button>
                                    </div>
                                  </div>

                                  <div className="p-4 flex flex-col flex-grow">
                                    <h3
                                      title={isAr ? product.titleAr : product.titleEn}
                                      className="font-display text-[17px] font-bold text-[#1F4D2B] leading-snug min-h-[3rem]"
                                    >
                                      {compactProductTitle(isAr ? product.titleAr : product.titleEn)}
                                    </h3>
                                    <p className="text-sm font-medium text-[#6B1B2A] mt-1 mb-2.5">
                                      {isAr ? product.subtitleAr : product.subtitleEn}
                                    </p>

                                    <div className="mt-auto pt-2 border-t border-[#E8A317]/30 flex items-center justify-between gap-1.5">
                                      {product.priceAr ? (
                                        <span className="font-display text-lg font-bold text-[#6B1B2A] whitespace-nowrap">
                                          {isAr ? product.priceAr : product.priceEn}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] font-bold text-[#1F4D2B] bg-[#EEF5F0] border border-[#1F4D2B]/15 px-2 py-0.5 rounded-lg">
                                          {isAr ? "سعر حسب الطلب" : "On Inquiry"}
                                        </span>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => handleAddToCart(product, "home_featured")}
                                        aria-label={isAr ? "أضف للسلة" : "Add to Cart"}
                                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#E8A317] hover:bg-[#6B1B2A] text-[#1F4D2B] hover:text-[#FBF1D9] text-xs font-bold transition-colors shrink-0"
                                      >
                                        <i className="fas fa-cart-plus"></i>
                                        <span>{isAr ? "أضف للسلة" : "Add to Cart"}</span>
                                      </button>
                                    </div>
                                  </div>
                                </article>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              /* Mobile: 2 cards side-by-side carousel */
              <div
                dir="ltr"
                onTouchStart={handleProductTouchStart}
                onTouchEnd={handleProductTouchEnd}
                className="relative overflow-hidden py-1"
              >
                <div
                  className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${productPage * 100}%)` }}
                >
                  {mobilePages.map((pageItems, pIdx) => {
                    const isActivePage = pIdx === productPage;
                    return (
                      <div
                        key={`mobile-page-${pIdx}`}
                        dir={isAr ? "rtl" : "ltr"}
                        className="w-full shrink-0 grid grid-cols-2 gap-3 px-0.5"
                        aria-hidden={!isActivePage}
                      >
                        {pageItems.map((product, cardIdx) => (
                          <article
                            key={
                              isActivePage
                                ? `${product.id}-active-${productPage}`
                                : product.id
                            }
                            style={
                              isActivePage
                                ? { animationDelay: `${cardIdx * 70}ms` }
                                : undefined
                            }
                            className={`product-surface flex flex-col group ${isActivePage ? "animate-product-reveal" : "opacity-85"
                              }`}
                          >
                            <div
                              className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FBF8EF] cursor-pointer"
                              onClick={() => openQuickView(product, "home_featured")}
                            >
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={isAr ? product.titleAr : product.titleEn}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-center"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                                  <i className="fas fa-image text-2xl"></i>
                                </div>
                              )}
                              {(isAr ? product.badgeAr : product.badgeEn) && (
                                <span
                                  className={`absolute top-2 start-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm ${badgeStyle(
                                    product.badgeTone
                                  )}`}
                                >
                                  {isAr ? product.badgeAr : product.badgeEn}
                                </span>
                              )}
                            </div>

                            <div className="p-2.5 flex flex-col flex-grow">
                              <h3
                                title={isAr ? product.titleAr : product.titleEn}
                                className="font-display text-[14px] font-bold text-[#1F4D2B] leading-snug min-h-[2.45rem]"
                              >
                                {compactProductTitle(isAr ? product.titleAr : product.titleEn)}
                              </h3>
                              <p className="text-xs font-medium text-[#6B1B2A] mt-1 mb-2">
                                {isAr ? product.subtitleAr : product.subtitleEn}
                              </p>

                              <div className="mt-auto pt-2 border-t border-[#E8A317]/30 flex items-center justify-between gap-1.5">
                                {product.priceAr ? (
                                  <span className="font-display text-sm font-bold text-[#6B1B2A] whitespace-nowrap">
                                    {isAr ? product.priceAr : product.priceEn}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold text-[#1F4D2B] bg-[#EEF5F0] border border-[#1F4D2B]/15 px-2 py-0.5 rounded-lg">
                                    {isAr ? "سعر حسب الطلب" : "On Inquiry"}
                                  </span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product, "home_featured")}
                                  aria-label={isAr ? "أضف للسلة" : "Add to Cart"}
                                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E8A317] hover:bg-[#6B1B2A] text-[#1F4D2B] hover:text-[#FBF1D9] text-[11px] font-bold transition-colors shrink-0"
                                >
                                  <i className="fas fa-cart-plus"></i>
                                  <span>{isAr ? "أضف" : "Add"}</span>
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Full Catalog CTA */}
            <div className="flex justify-center sm:justify-end pt-1">
              <Link
                to="/tuotteemme"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1F4D2B] hover:text-[#6B1B2A] transition-colors"
              >
                <span>
                  {isAr
                    ? `تصفح كل المنتجات (${catalog.length})`
                    : `Browse all ${catalog.length} products`}
                </span>
                <i className={`fas ${isAr ? "fa-arrow-left" : "fa-arrow-right"} text-xs`}></i>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 3. Scrolling Marquee Trust Bar */}
      <section className="bg-[#6B1B2A] text-[#FBF1D9] py-2.5 sm:py-3.5 w-full max-w-full overflow-hidden border-y-2 border-[#E8A317]">
        <div
          className={`flex w-max whitespace-nowrap ${isAr ? "animate-marquee-rtl" : "animate-marquee"
            }`}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 sm:gap-10 px-4 sm:px-5 text-xs sm:text-base font-bold">
              <span className="flex items-center gap-2">
                <span>🍯</span>
                <span>
                  {isAr
                    ? "عسل جاد — من منحلنا لبيتك"
                    : "Gad Honey — From Our Apiary to Your Home"}
                </span>
              </span>
              <span className="text-[#E8A317]">•</span>
              <span className="flex items-center gap-2">
                <span>🌿</span>
                <span>
                  {isAr
                    ? "عسل طبيعي 100% خام وغير مبستر"
                    : "100% Pure Raw & Unpasteurized Honey"}
                </span>
              </span>
              <span className="text-[#E8A317]">•</span>
              <span className="flex items-center gap-2">
                <span>🐝</span>
                <span>
                  {isAr
                    ? "من مناحل عسل جاد مباشرة دون أي إضافات"
                    : "Direct From Gad Honey Hives With Zero Additives"}
                </span>
              </span>
              <span className="text-[#E8A317]">•</span>
              <span className="flex items-center gap-2">
                <span>✨</span>
                <span>
                  {isAr
                    ? "ضمان النقاء والطعم الأصيل في كل عبوة"
                    : "Guaranteed Purity & Authentic Taste in Every Jar"}
                </span>
              </span>
              <span className="text-[#E8A317]">•</span>
              <span className="flex items-center gap-2">
                <span>🚚</span>
                <span>
                  {isAr
                    ? "توصيل سريع وآمن لجميع المحافظات"
                    : "Fast & Safe Delivery Across Egypt"}
                </span>
              </span>
              <span className="text-[#E8A317]">•</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Interactive Shop by Benefit Section ("تسوّق حسب الفائدة") */}
      <section className="bg-[#F4E5C0]/70 py-7 sm:py-16 border-b border-[#E8A317]/35">
        <div className="page-shell">
          <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-10 px-2 sm:px-0">
            <h2 className="section-heading [text-wrap:balance]">
              {isAr ? "تسوّق حسب الفائدة" : "Shop by Benefit"}
            </h2>
            <p className="mt-2 text-[#6B1B2A] font-semibold text-[13px] sm:text-lg leading-relaxed [text-wrap:balance]">
              {isAr
                ? "اختر الفئة المناسبة لاحتياجك لتصفح منتجات النحل المناسبة لك"
                : "Filter our honey and bee products by your daily wellness or gifting needs"}
            </p>
          </div>

          {/* Mobile Filter Pills (2-column grid matching mobile showcase) */}
          <div className="grid grid-cols-2 gap-2.5 mb-6 sm:hidden">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={`mob-${tab.id}`}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${tab.id === "all" ? "col-span-2" : ""
                    } ${active
                      ? "bg-[#E8A317] text-[#1F4D2B] border border-[#1F4D2B]/30 shadow-md"
                      : "bg-[#1F4D2B] text-[#FBF1D9] border border-[#E8A317]/40 hover:bg-[#6B1B2A]"
                    }`}
                >
                  <i className={`fas ${tab.icon} text-xs`}></i>
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Filter Pills (unchanged) */}
          <div className="hidden sm:flex flex-wrap justify-center gap-2.5 mb-10">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-5 py-2.5 rounded-full text-base font-bold transition-all duration-200 ${active
                    ? "bg-[#1F4D2B] text-[#FBF1D9] border border-[#E8A317] shadow-md"
                    : "bg-[#FFFDF7] text-[#6B1B2A] border border-[#E8A317]/45 hover:border-[#6B1B2A] hover:bg-[#6B1B2A] hover:text-[#FBF1D9]"
                    }`}
                >
                  {isAr ? tab.labelAr : tab.labelEn}
                </button>
              );
            })}
          </div>

          {/* Filtered Products */}
          {filteredProducts.length === 0 ? (
            <div className="bg-[#FFFDF7] border border-[#E8A317]/40 rounded-2xl p-8 text-center">
              <p className="text-sm sm:text-base font-bold text-[#1F4D2B]">
                {loadingCatalog
                  ? isAr
                    ? "جاري تحميل المنتجات..."
                    : "Loading products..."
                  : isAr
                    ? "لا توجد منتجات في هذا القسم حالياً."
                    : "No products available in this category right now."}
              </p>
            </div>
          ) : (
            <>
              {/* Mobile ONLY (< sm): Card + peek of next card horizontal carousel scrolling every 3 seconds */}
              <div
                data-mobile-benefit-carousel="true"
                onTouchStart={handleBenefitTouchStart}
                onTouchEnd={handleBenefitTouchEnd}
                className="sm:hidden space-y-4"
              >
                <div dir={isAr ? "rtl" : "ltr"} className="relative overflow-hidden py-1">
                  <div
                    className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform: `translateX(${isAr ? benefitMobileIdx * 78 : -(benefitMobileIdx * 78)
                        }%)`,
                    }}
                  >
                    {filteredProducts.map((product, idx) => {
                      const isActive = idx === benefitMobileIdx;
                      return (
                        <div
                          key={`mob-benefit-${product.id}`}
                          className="w-[78%] shrink-0 pe-3"
                          aria-hidden={!isActive && idx !== benefitMobileIdx + 1}
                        >
                          <article
                            className={`bg-[#FFFDF7] border-2 rounded-3xl overflow-hidden shadow-md transition-all duration-300 h-full flex flex-col ${isActive
                              ? "border-[#E8A317] scale-100 opacity-100"
                              : "border-[#E8A317]/40 scale-[0.97] opacity-85"
                              }`}
                          >
                            <div
                              className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FBF8EF] cursor-pointer"
                              onClick={() => openQuickView(product, "home_benefit_mobile")}
                            >
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={isAr ? product.titleAr : product.titleEn}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-center"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                                  <i className="fas fa-image text-3xl"></i>
                                </div>
                              )}
                              {(isAr ? product.badgeAr : product.badgeEn) && (
                                <span className="absolute top-3 start-3 text-[11px] font-bold text-[#FBF1D9] bg-[#1F4D2B] border border-[#E8A317]/60 px-3 py-1 rounded-full shadow-sm">
                                  {isAr ? product.badgeAr : product.badgeEn}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(product, "home_benefit_mobile");
                                }}
                                aria-label={isAr ? "أضف للسلة" : "Add to Cart"}
                                className="absolute bottom-3 start-3 w-11 h-11 rounded-2xl bg-[#FFFDF7]/95 border border-[#E8A317] text-[#1F4D2B] hover:bg-[#1F4D2B] hover:text-[#FBF1D9] flex items-center justify-center shadow-md transition-colors"
                              >
                                <i className="fas fa-shopping-bag text-base"></i>
                              </button>
                            </div>

                            <div className="p-4 text-center">
                              <h3
                                title={isAr ? product.titleAr : product.titleEn}
                                className="font-display text-lg font-bold text-[#1F4D2B] leading-snug"
                              >
                                {compactProductTitle(isAr ? product.titleAr : product.titleEn)}
                              </h3>
                              <p className="text-xs font-semibold text-[#6B1B2A] mt-0.5">
                                {isAr ? product.subtitleAr : product.subtitleEn}
                              </p>
                              <div className="mt-3 flex items-center justify-between gap-2 pt-3 border-t border-[#E8A317]/30">
                                <span className="font-display text-lg font-bold text-[#6B1B2A]">
                                  {(isAr ? product.priceAr : product.priceEn) ||
                                    (isAr ? "تواصل للطلب" : "Direct Inquiry")}
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleAddToCart(product, "home_benefit_mobile")}
                                    className="px-4 py-2 rounded-xl bg-[#E8A317] hover:bg-[#6B1B2A] text-[#1F4D2B] hover:text-[#FBF1D9] text-xs font-bold transition-colors"
                                  >
                                    {isAr ? "أضف للسلة" : "Add"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </article>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Slide Controls + Counter */}
                {filteredProducts.length > 1 && (
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setBenefitMobileIdx(
                          (prev) =>
                            (prev - 1 + filteredProducts.length) %
                            filteredProducts.length
                        )
                      }
                      aria-label={isAr ? "المنتج السابق" : "Previous product"}
                      className="w-8 h-8 rounded-full bg-[#FFFDF7] border border-[#E8A317]/60 text-[#1F4D2B] flex items-center justify-center shadow-sm"
                    >
                      <i className={`fas ${isAr ? "fa-chevron-right" : "fa-chevron-left"} text-xs`}></i>
                    </button>
                    <span className="text-xs font-bold text-[#1F4D2B] bg-[#FFFDF7] border border-[#E8A317]/50 px-3 py-1 rounded-full tabular-nums">
                      {benefitMobileIdx + 1} / {filteredProducts.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBenefitMobileIdx(
                          (prev) => (prev + 1) % filteredProducts.length
                        )
                      }
                      aria-label={isAr ? "المنتج التالي" : "Next product"}
                      className="w-8 h-8 rounded-full bg-[#FFFDF7] border border-[#E8A317]/60 text-[#1F4D2B] flex items-center justify-center shadow-sm"
                    >
                      <i className={`fas ${isAr ? "fa-chevron-left" : "fa-chevron-right"} text-xs`}></i>
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop ONLY (sm+): Existing grid layout unchanged */}
              <div className="hidden sm:block space-y-6">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleBenefitProducts.map((product) => (
                    <div
                      key={`tab-${product.id}`}
                      className="bg-[#FFFDF7] border border-[#E8A317]/40 rounded-2xl p-5 flex gap-4 items-center hover:border-[#E8A317] hover:shadow-lg transition-all duration-300"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={isAr ? product.titleAr : product.titleEn}
                          className="w-28 h-28 rounded-xl object-contain shrink-0 bg-[#FBF8EF] border border-[#E8A317]/30"
                        />
                      ) : (
                        <div className="w-28 h-28 rounded-xl shrink-0 bg-[#FBF1D9] border border-[#E8A317]/30 flex items-center justify-center text-[#B87A14]">
                          <i className="fas fa-image"></i>
                        </div>
                      )}
                      <div className="flex-grow min-w-0">
                        {(isAr ? product.badgeAr : product.badgeEn) && (
                          <span className="inline-block text-[11px] font-bold text-[#FBF1D9] bg-[#1F4D2B] border border-[#E8A317]/50 px-2.5 py-0.5 rounded-full mb-1.5">
                            {isAr ? product.badgeAr : product.badgeEn}
                          </span>
                        )}
                        <h3 className="font-display text-lg font-bold text-[#1F4D2B] leading-snug">
                          {isAr ? product.titleAr : product.titleEn}
                        </h3>
                        <p className="text-sm font-semibold text-[#6B1B2A] mt-0.5">
                          {isAr ? product.subtitleAr : product.subtitleEn}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-base text-[#6B1B2A]">
                            {(isAr ? product.priceAr : product.priceEn) ||
                              (isAr ? "تواصل للطلب" : "Direct Inquiry")}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, "home_benefit_tab")}
                              className="px-3.5 py-2 rounded-lg bg-[#1F4D2B] hover:bg-[#6B1B2A] text-[#FBF1D9] text-sm font-bold transition-colors"
                            >
                              {isAr ? "أضف للسلة" : "Add"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {filteredProducts.length > 6 && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllBenefit((prev) => !prev)}
                      className="btn-secondary text-sm"
                    >
                      <span>
                        {showAllBenefit
                          ? isAr
                            ? "عرض عدد أقل"
                            : "Show Less"
                          : isAr
                            ? `عرض جميع منتجات القسم (${filteredProducts.length})`
                            : `Show All (${filteredProducts.length})`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 5. Customer Reviews Section */}
      <section id="reviews" className="page-shell pt-10 sm:pt-16 pb-16 sm:pb-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 text-center md:text-start">
          <div>
            <span className="inline-block text-xs font-bold text-[#6B1B2A] bg-[#FFFDF7] border border-[#E8A317]/60 px-3.5 py-1 rounded-full mb-3">
              {isAr ? "تجارب حقيقية" : "Verified Experiences"}
            </span>
            <h2 className="section-heading [text-wrap:balance]">
              {isAr ? "آراء عملاؤنا" : "Customer Reviews"}
            </h2>
          </div>

          {reviews.length > 0 && (
            <div className="inline-flex items-center gap-3 bg-[#FFFDF7] border border-[#E8A317]/60 rounded-2xl px-5 py-3 shadow-sm">
              <div className="text-[#E8A317] text-base">★</div>
              <div className="text-sm font-bold text-[#1F4D2B]">
                {isAr
                  ? `متوسط التقييم: ${(
                    reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
                    reviews.length
                  ).toFixed(1)} / 5 (${reviews.length})`
                  : `Average Rating: ${(
                    reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
                    reviews.length
                  ).toFixed(1)} / 5 (${reviews.length})`}
              </div>
            </div>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="bg-[#FFFDF7] border border-[#E8A317]/45 rounded-2xl p-8 text-center">
            <p className="font-bold text-base text-[#1F4D2B]">
              {isAr
                ? "لا توجد تقييمات معتمدة معروضة بعد"
                : "No published customer reviews yet"}
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#6B1B2A] mt-1 [text-wrap:balance]">
              {isAr
                ? "كن أول من يشاركنا رأيه الحقيقي بعد تجربة عسل جاد."
                : "Be the first to share your honest experience with Gad Honey."}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <div
                key={review.feedbackId}
                className="review-card review-testimonial-card flex flex-col justify-between text-start"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="review-avatar shrink-0" aria-hidden="true">
                    <img
                      src={resolveProductImageUrl(review.profileImage) || "/gad-honey-logo.png"}
                      alt=""
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied === "1") return;
                        img.dataset.fallbackApplied = "1";
                        img.src = "/gad-honey-logo.png";
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-grow">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base sm:text-lg font-bold text-[#1F4D2B]">
                          {review.displayName || (isAr ? "عميل عسل جاد" : "Gad Honey Customer")}
                        </p>
                        <p className="text-xs font-semibold text-[#6B1B2A] mt-0.5">
                          {new Date(review.createdAt).toLocaleDateString(
                            isAr ? "ar-EG" : "en-US"
                          )}
                        </p>
                      </div>
                      <span className="review-verified-mark" title={isAr ? "تقييم مراجَع" : "Reviewed"}>
                        <i className="fas fa-check"></i>
                      </span>
                    </div>
                    <p className="mt-3 text-[#1F4D2B] font-medium text-sm sm:text-base leading-relaxed">
                      {review.comment}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F4D2B] bg-[#FBF1D9] border border-[#E8A317]/45 px-2.5 py-1 rounded-full">
                        <i className="fas fa-comment-dots text-[#B87A14]"></i>
                        {review.category}
                      </span>
                      <div className="review-stars-display" aria-label={`${review.rating} / 5`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <i
                            key={index}
                            className={`fas fa-star ${index < review.rating ? "is-filled" : ""}`}
                          ></i>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowFeedbackForm((prev) => !prev)}
            className="btn-secondary text-xs sm:text-sm"
          >
            <i className="fas fa-comment-alt"></i>
            <span>
              {showFeedbackForm
                ? isAr
                  ? "إخفاء نموذج التقييم"
                  : "Hide Feedback Form"
                : isAr
                  ? "شاركنا رأيك في عسل جاد"
                  : "Leave Your Feedback"}
            </span>
          </button>
          {showFeedbackForm && (
            <div className="max-w-2xl mx-auto mt-5">
              <FeedbackWidget pagePath="/" compact />
            </div>
          )}
        </div>
      </section>

      {/* 7. Trust & Value Icon Box */}
      <section className="bg-[#F4E5C0]/60 border-t border-[#E8A317]/40 py-10 sm:py-16">
        <div className="page-shell grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[
            {
              icon: "fa-leaf",
              titleAr: "منتجاتنا طبيعية 100%",
              titleEn: "100% Natural Products",
              bodyAr: "عسل خام غير مسخن أو مبستر يحافظ على كامل الفوائد.",
              bodyEn: "Unheated raw honey preserving full natural nutrients.",
            },
            {
              icon: "fa-award",
              titleAr: "ضمان الجودة والطعم",
              titleEn: "Quality Guaranteed",
              bodyAr: "عناية دقيقة بكل خلية في مناحل عسل جاد.",
              bodyEn: "Carefully tended hives across Gad Honey apiaries.",
            },
            {
              icon: "fa-truck",
              titleAr: "دفع عند الاستلام وتوصيل سريع",
              titleEn: "Cash on Delivery",
              bodyAr: "اطلب الآن وسدّد القيمة عند استلام طلبك في جميع المحافظات.",
              bodyEn: "Order online and pay securely on delivery across all governorates.",
            },
            {
              icon: "fa-shield-alt",
              titleAr: "تغليف آمن وجودة مضمونة",
              titleEn: "Safe Packaging",
              bodyAr: "عبوات محكمة الإغلاق تحافظ على الطعم النقي والقوام الطبيعي.",
              bodyEn: "Sealed jars protecting authentic aroma and natural texture.",
            },
          ].map((box) => (
            <div
              key={box.titleEn}
              className="bg-[#FFFDF7] border border-[#E8A317]/45 rounded-2xl p-6 text-center hover:border-[#6B1B2A]/60 hover:shadow-md transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1F4D2B] text-[#E8A317] flex items-center justify-center mx-auto mb-4 text-xl">
                <i className={`fas ${box.icon}`}></i>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#1F4D2B]">
                {isAr ? box.titleAr : box.titleEn}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#6B1B2A] leading-relaxed">
                {isAr ? box.bodyAr : box.bodyEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="bg-[#FBF1D9] border-2 border-[#E8A317] rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl grid sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#FBF8EF] flex flex-col justify-center relative border-b sm:border-b-0 sm:border-e border-[#E8A317]/30">
              <div className="relative aspect-square w-full overflow-hidden">
                <img
                  src={quickViewImage || quickViewProduct.image}
                  alt={isAr ? quickViewProduct.titleAr : quickViewProduct.titleEn}
                  className="w-full h-full object-contain"
                />
                {(isAr ? quickViewProduct.badgeAr : quickViewProduct.badgeEn) && (
                  <span
                    className={`absolute top-4 start-4 text-xs font-bold px-3 py-1 rounded-full shadow-sm ${badgeStyle(
                      quickViewProduct.badgeTone
                    )}`}
                  >
                    {isAr ? quickViewProduct.badgeAr : quickViewProduct.badgeEn}
                  </span>
                )}
              </div>
              {quickViewProduct.images && quickViewProduct.images.length > 1 && (
                <div className="p-2.5 flex gap-2 overflow-x-auto bg-[#FBF1D9]/90 border-t border-[#E8A317]/30">
                  {quickViewProduct.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setQuickViewImage(imgUrl)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 ${(quickViewImage || quickViewProduct.image) === imgUrl
                        ? "border-[#1F4D2B]"
                        : "border-transparent opacity-75"
                        }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1F4D2B] leading-snug">
                    {isAr ? quickViewProduct.titleAr : quickViewProduct.titleEn}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(null)}
                    aria-label={isAr ? "إغلاق" : "Close"}
                    className="w-8 h-8 rounded-full bg-[#FFFDF7] border border-[#E8A317]/60 hover:bg-[#6B1B2A] hover:text-[#FBF1D9] text-[#1F4D2B] flex items-center justify-center shrink-0 transition-colors"
                  >
                    <i className="fas fa-times text-sm"></i>
                  </button>
                </div>
                <p className="text-sm font-bold text-[#6B1B2A] mt-1">
                  {isAr
                    ? quickViewProduct.subtitleAr
                    : quickViewProduct.subtitleEn}
                </p>
                {quickViewProduct.priceAr && (
                  <div className="mt-3 inline-flex items-baseline gap-2 bg-[#FFFDF7] border border-[#E8A317]/50 rounded-xl px-4 py-2 shadow-sm">
                    <span className="font-display text-2xl sm:text-[26px] font-bold text-[#6B1B2A]">
                      {isAr ? quickViewProduct.priceAr : quickViewProduct.priceEn}
                    </span>
                  </div>
                )}
                <p className="text-sm sm:text-[15px] font-medium text-[#1F4D2B] mt-4 leading-7">
                  {isAr ? quickViewProduct.descAr : quickViewProduct.descEn}
                </p>
                <ul className="mt-4 pt-3 border-t border-[#E8A317]/25 space-y-2.5">
                  {(isAr
                    ? quickViewProduct.highlightsAr
                    : quickViewProduct.highlightsEn
                  ).map((h) => (
                    <li
                      key={h}
                      className="text-sm font-semibold text-[#1F4D2B] flex items-center gap-2.5"
                    >
                      <i className="fas fa-check-circle text-[#1F4D2B] text-sm shrink-0"></i>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E8A317]/35 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleAddToCart(quickViewProduct);
                    setQuickViewProduct(null);
                  }}
                  className="btn-primary w-full justify-center text-sm sm:text-base"
                >
                  <i className="fas fa-cart-plus"></i>
                  <span>{isAr ? "أضف إلى السلة" : "Add to Cart"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Added to Cart Toast */}
      {addedToast && (
        <div className="fixed bottom-20 sm:bottom-24 inset-x-4 sm:inset-x-auto sm:end-5 z-50 bg-[#1F4D2B] text-[#FBF1D9] border-2 border-[#E8A317] rounded-2xl shadow-2xl px-4 sm:px-5 py-3 flex items-center justify-between gap-3 sm:max-w-sm animate-fade-in">
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <i className="fas fa-check-circle text-[#E8A317] text-lg"></i>
            <span>
              {isAr
                ? `تمت إضافة "${addedToast}" للسلة`
                : `Added "${addedToast}" to cart`}
            </span>
          </div>
          <Link
            to="/cart"
            className="shrink-0 px-3 py-1.5 rounded-lg bg-[#E8A317] text-[#1F4D2B] text-xs font-bold hover:bg-[#FBF1D9] transition-colors"
          >
            {isAr ? "عرض السلة" : "View Cart"}
          </Link>
        </div>
      )}
    </main>
  );
}
