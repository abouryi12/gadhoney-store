import React, { useContext, useEffect, useState } from "react";
import { LanguageContext } from "../components/LanguageContext";
import { CartContext } from "../components/CartContext";
import { Link } from "react-router-dom";
import Spinner from "../components/Spinner";
import ProgressiveImage from "../components/ProgressiveImage";
import AddedToCartToast from "../components/AddedToCartToast";
import {
  fetchStoreProducts,
  resolveProductImageUrl,
} from "../api/storeApi";
import { trackEvent } from "../lib/analytics";

interface ProductListItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  image: string;
  images: string[];
  alt: string;
  badgeAr: string;
}

export default function Products() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const { dispatch } = useContext(CartContext);
  const [isLoading, setIsLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [items, setItems] = useState<ProductListItem[]>([]);
  const isAr = language === "ar";

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchStoreProducts().then((remote) => {
      if (!mounted) return;
      if (remote && Array.isArray(remote)) {
        setItems(
          remote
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
                nameAr: p.titleAr,
                nameEn: p.titleEn || p.titleAr,
                descAr: p.descAr,
                descEn: p.descEn || p.descAr,
                price: Number(p.priceEgp || 0) * 100,
                image: mainImg,
                images: gallery,
                alt: p.titleAr,
                badgeAr: p.badgeAr || "",
              };
            })
        );
      } else {
        setItems([]);
      }
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!addedToast) return;
    const timer = setTimeout(() => setAddedToast(null), 3500);
    return () => clearTimeout(timer);
  }, [addedToast]);

  const addToCart = (item: ProductListItem) => {
    dispatch({
      type: "ADD",
      item: {
        id: item.id,
        name: isAr ? item.nameAr : item.nameEn,
        price: item.price,
        image: item.image,
        alt: item.alt,
      },
    });
    trackEvent({
      eventName: "add_to_cart",
      path: "/products",
      productId: item.id,
      metadata: {
        quantity: 1,
        priceEgp: Math.round(item.price / 100),
        source: "products_page",
      },
    });
    setAddedId(item.id);
    setAddedToast(isAr ? item.nameAr : item.nameEn);
    setTimeout(() => setAddedId(null), 2000);
  };

  return (
    <div className="bg-[#FBF1D9] py-6 sm:py-20">
      <div className="page-shell mb-6 text-center sm:mb-14">
        <h1 className="section-heading max-sm:text-[25px]">
          {isAr ? "منتجاتنا" : "Our products"}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm font-semibold text-[#6B1B2A] sm:mt-4 sm:text-lg">
          {isAr
            ? "عسل خام ومنتجات نحل من منحلنا لبيتك"
            : "Raw honey and bee products from our apiary to your home"}
        </p>
      </div>

      {isLoading ? (
        <div className="page-shell py-16 flex justify-center">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <div className="page-shell max-w-2xl mx-auto">
          <div className="bg-[#FFFDF7] border-2 border-[#E8A317]/50 rounded-3xl p-10 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#1F4D2B] text-[#E8A317] flex items-center justify-center mx-auto mb-4 text-2xl">
              <i className="fas fa-leaf"></i>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1F4D2B]">
              {isAr ? "تشكيلة الموسم الجديد قيد التجهيز" : "New Harvest Coming Soon"}
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium text-[#6B1B2A] max-w-md mx-auto">
              {isAr
                ? "نعمل حالياً على تجهيز دفعة جديدة من عسل جاد الطبيعي الخام، ترقبوا توفر المنتجات قريباً."
                : "We are currently preparing a fresh batch of pure raw Gad Honey. Check back soon for available jars."}
            </p>
            <Link to="/" className="btn-primary mt-6 inline-flex">
              <span>{isAr ? "العودة للرئيسية" : "Back to Home"}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="page-shell grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          {items.map((item, index) => (
            <article key={item.id} className="product-surface flex flex-col h-full">
              <Link
                to={`/products/${item.id}`}
                className="relative block aspect-[4/3.4] w-full shrink-0 overflow-hidden bg-[#FBF8EF] sm:aspect-square"
                aria-label={isAr ? item.nameAr : item.nameEn}
              >
                {item.image ? (
                  <ProgressiveImage
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    src={item.image}
                    alt={item.alt}
                    loading={index < 8 ? "eager" : "lazy"}
                    fetchPriority={index < 4 ? "high" : "auto"}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                    <i className="fas fa-image text-3xl"></i>
                  </div>
                )}
                {item.badgeAr && (
                  <span className="absolute start-3 top-3 hidden rounded-full border border-[#E8A317]/60 bg-[#1F4D2B] px-2.5 py-0.5 text-xs font-bold text-[#FBF1D9] sm:block">
                    {item.badgeAr}
                  </span>
                )}
              </Link>
              <div className="flex flex-grow flex-col p-2.5 sm:p-4">
                <h2
                  title={isAr ? item.nameAr : item.nameEn}
                  className="line-clamp-2 min-h-[2.45rem] font-display text-[14px] font-bold leading-snug text-[#1F4D2B] sm:min-h-[2.75rem] sm:text-base"
                >
                  <Link to={`/products/${item.id}`}>
                    {isAr ? item.nameAr : item.nameEn}
                  </Link>
                </h2>
                <p className="mt-2 hidden min-h-[2.6rem] flex-grow text-[13px] font-medium leading-relaxed text-[#1F4D2B] line-clamp-2 sm:block">
                  {isAr ? item.descAr : item.descEn}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-[#E8A317]/30 pt-2.5">
                  <span className="whitespace-nowrap font-display text-[17px] font-extrabold leading-none text-[#5A1622] sm:text-lg">
                    {Math.round(item.price / 100)} {isAr ? "ج.م" : "EGP"}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(item)}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#E8A317] px-2.5 py-1.5 text-[11px] font-bold text-[#1F4D2B] transition-colors hover:bg-[#6B1B2A] hover:text-[#FBF1D9] sm:px-3 sm:text-xs"
                  >
                    <i className="fas fa-cart-plus"></i>
                    <span>
                      {addedId === item.id
                        ? isAr
                          ? "تمت الإضافة ✓"
                          : "Added ✓"
                        : isAr
                          ? "أضف"
                          : "Add"}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="page-shell mt-8 text-center sm:mt-12">
        <Link to="/cart" className="btn-emerald">
          <i className="fas fa-shopping-bag"></i>
          <span>{isAr ? "الانتقال إلى سلة التسوق" : "Go to Shopping Cart"}</span>
        </Link>
      </div>

      <AddedToCartToast title={addedToast} isAr={isAr} />
    </div>
  );
}
