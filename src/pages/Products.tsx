import React, { useContext, useEffect, useState } from "react";
import { LanguageContext } from "../components/LanguageContext";
import { CartContext } from "../components/CartContext";
import { Link } from "react-router-dom";
import Spinner from "../components/Spinner";
import ProgressiveImage from "../components/ProgressiveImage";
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
  const [selectedProduct, setSelectedProduct] = useState<ProductListItem | null>(
    null
  );
  const [activeImage, setActiveImage] = useState<string>("");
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
      path: "/tuotteemme",
      productId: item.id,
      metadata: {
        quantity: 1,
        priceEgp: Math.round(item.price / 100),
        source: "products_page",
      },
    });
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 2000);
  };

  const openDetails = (item: ProductListItem) => {
    setSelectedProduct(item);
    setActiveImage(item.image || item.images?.[0] || "");
    trackEvent({
      eventName: "product_view",
      path: "/tuotteemme",
      productId: item.id,
      metadata: { source: "products_page" },
    });
  };

  const actionClass =
    "inline-flex items-center justify-center gap-1.5 sm:gap-2 w-full mt-3 sm:mt-6 px-3 py-2 sm:px-5 sm:py-3 text-xs sm:text-sm font-bold bg-[#E8A317] text-[#1F4D2B] rounded-xl transition-colors hover:bg-[#6B1B2A] hover:text-[#FBF1D9]";

  return (
    <div className="py-10 sm:py-20 bg-[#FBF1D9]">
      <div className="page-shell text-center mb-10 sm:mb-14">
        <span className="inline-block text-xs font-bold text-[#6B1B2A] bg-[#FFFDF7] border border-[#E8A317]/60 px-3.5 py-1 rounded-full mb-3">
          {isAr ? "المتجر الإلكتروني" : "Shop"}
        </span>
        <h1 className="section-heading">
          {isAr ? "منتجاتنا" : "Our products"}
        </h1>
        <p className="mt-4 text-[#6B1B2A] font-semibold max-w-2xl mx-auto text-base sm:text-lg">
          {isAr
            ? "عسل غير مسخن ومنتجات نحل مباشرة من منحلنا الصغير — أضفها مباشرة إلى سلة التسوق."
            : "Unheated honey and bee products straight from our small apiary — add directly to your cart."}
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
          {items.map((item) => (
            <article key={item.id} className="product-surface flex flex-col h-full">
              <div
                className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FBF8EF] cursor-pointer"
                onClick={() => openDetails(item)}
              >
                {item.image ? (
                  <ProgressiveImage
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    src={item.image}
                    alt={item.alt}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                    <i className="fas fa-image text-3xl"></i>
                  </div>
                )}
                {item.badgeAr && (
                  <span className="absolute top-2 start-2 sm:top-3 sm:start-3 bg-[#1F4D2B] text-[#FBF1D9] border border-[#E8A317]/60 text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 rounded-full">
                    {item.badgeAr}
                  </span>
                )}
              </div>
              <div className="p-3 sm:p-4 flex flex-col flex-grow">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-2">
                  <h2
                    title={isAr ? item.nameAr : item.nameEn}
                    className="font-display text-[14px] sm:text-base font-bold text-[#1F4D2B] leading-snug min-h-[2.45rem] sm:min-h-[2.75rem]"
                  >
                    {isAr ? item.nameAr : item.nameEn}
                  </h2>
                  <p className="font-display text-sm sm:text-lg font-bold text-[#6B1B2A] whitespace-nowrap">
                    {Math.round(item.price / 100)} {isAr ? "ج.م" : "EGP"}
                  </p>
                </div>
                <p className="hidden sm:block mt-2 text-[#1F4D2B]/85 font-medium text-xs leading-relaxed line-clamp-2 flex-grow">
                  {isAr ? item.descAr : item.descEn}
                </p>
                <button
                  type="button"
                  onClick={() => addToCart(item)}
                  className={`${actionClass} mt-auto`}
                >
                  <i className="fas fa-cart-plus"></i>
                  <span>
                    {addedId === item.id
                      ? isAr
                        ? "تمت الإضافة ✓"
                        : "Added ✓"
                      : isAr
                        ? "أضف للسلة"
                        : "Add to cart"}
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="page-shell mt-12 text-center">
        <Link to="/cart" className="btn-emerald">
          <i className="fas fa-shopping-bag"></i>
          <span>{isAr ? "الانتقال إلى سلة التسوق" : "Go to Shopping Cart"}</span>
        </Link>
      </div>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-[#FBF1D9] border-2 border-[#E8A317] rounded-2xl sm:rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl grid sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#FBF8EF] flex flex-col justify-center border-b sm:border-b-0 sm:border-e border-[#E8A317]/30">
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src={activeImage || selectedProduct.image}
                  alt={selectedProduct.alt}
                  className="w-full h-full object-contain"
                />
              </div>
              {selectedProduct.images.length > 1 && (
                <div className="p-2 flex gap-2 overflow-x-auto bg-[#FBF1D9]/80 border-t border-[#E8A317]/30">
                  {selectedProduct.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 ${
                        (activeImage || selectedProduct.image) === imgUrl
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
            <div className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#1F4D2B]">
                    {isAr ? selectedProduct.nameAr : selectedProduct.nameEn}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label={isAr ? "إغلاق" : "Close"}
                    className="w-8 h-8 rounded-full bg-[#FFFDF7] border border-[#E8A317]/60 text-[#1F4D2B] flex items-center justify-center shrink-0"
                  >
                    <i className="fas fa-times text-sm"></i>
                  </button>
                </div>
                <div className="mt-3 inline-flex items-baseline gap-2 bg-[#FFFDF7] border border-[#E8A317]/50 rounded-xl px-4 py-1.5 shadow-sm">
                  <span className="font-display text-2xl font-bold text-[#6B1B2A]">
                    {Math.round(selectedProduct.price / 100)} {isAr ? "ج.م" : "EGP"}
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] font-medium text-[#1F4D2B] mt-4 leading-7">
                  {isAr ? selectedProduct.descAr : selectedProduct.descEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="btn-primary w-full justify-center text-sm"
              >
                <i className="fas fa-cart-plus"></i>
                <span>{isAr ? "أضف للسلة" : "Add to Cart"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
