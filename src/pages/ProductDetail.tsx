import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CartContext } from "../components/CartContext";
import { LanguageContext } from "../components/LanguageContext";
import ProgressiveImage from "../components/ProgressiveImage";
import AddedToCartToast from "../components/AddedToCartToast";
import Spinner from "../components/Spinner";
import {
  ApiProduct,
  fetchStoreProducts,
  resolveProductImageUrl,
} from "../api/storeApi";
import { trackEvent } from "../lib/analytics";

export default function ProductDetail() {
  const { productId = "" } = useParams();
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const { dispatch } = useContext(CartContext);
  const isAr = language === "ar";
  const [product, setProduct] = useState<ApiProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");
  const [added, setAdded] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchStoreProducts().then((products) => {
      if (!mounted) return;
      const found =
        products?.find(
          (item) => String(item.id) === productId && item.active !== false
        ) || null;
      setProduct(found);
      setActiveImage(
        found
          ? resolveProductImageUrl(found.image) ||
              resolveProductImageUrl(found.images?.[0])
          : ""
      );
      setIsLoading(false);
      if (found) {
        trackEvent({
          eventName: "product_view",
          path: `/products/${found.id}`,
          productId: String(found.id),
          metadata: { source: "product_page" },
        });
      }
    });
    return () => {
      mounted = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!addedToast) return;
    const timer = setTimeout(() => setAddedToast(null), 3500);
    return () => clearTimeout(timer);
  }, [addedToast]);

  if (isLoading) {
    return (
      <div className="py-20 bg-[#FBF1D9] flex justify-center">
        <Spinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-16 sm:py-24 bg-[#FBF1D9]">
        <div className="page-shell max-w-2xl mx-auto text-center bg-[#FFFDF7] border-2 border-[#E8A317]/50 rounded-3xl p-10 shadow-sm">
          <h1 className="font-display text-2xl font-bold text-[#1F4D2B]">
            {isAr ? "المنتج غير متاح" : "Product unavailable"}
          </h1>
          <p className="mt-2 text-[#6B1B2A] font-medium">
            {isAr
              ? "ربما تغير رابط المنتج أو لم يعد متوفرًا."
              : "This product link may have changed or the product is no longer available."}
          </p>
          <Link to="/products" className="btn-primary mt-6 inline-flex">
            {isAr ? "تصفح المنتجات" : "Browse products"}
          </Link>
        </div>
      </div>
    );
  }

  const title = isAr ? product.titleAr : product.titleEn || product.titleAr;
  const subtitle = isAr
    ? product.subtitleAr
    : product.subtitleEn || product.subtitleAr;
  const description = isAr
    ? product.descAr
    : product.descEn || product.descAr;
  const badge = isAr ? product.badgeAr : product.badgeEn || product.badgeAr;
  const highlights = isAr ? product.highlightsAr : product.highlightsEn;
  const gallery = Array.from(
    new Set(
      [
        resolveProductImageUrl(product.image),
        ...(product.images || []).map(resolveProductImageUrl),
      ].filter(Boolean)
    )
  );

  const addToCart = () => {
    dispatch({
      type: "ADD",
      item: {
        id: String(product.id),
        name: title,
        price: Number(product.priceEgp || 0) * 100,
        image: gallery[0] || "",
        alt: product.titleAr,
      },
    });
    trackEvent({
      eventName: "add_to_cart",
      path: `/products/${product.id}`,
      productId: String(product.id),
      metadata: {
        quantity: 1,
        priceEgp: Number(product.priceEgp || 0),
        source: "product_page",
      },
    });
    setAdded(true);
    setAddedToast(title);
    window.setTimeout(() => setAdded(false), 2000);
  };

  const shareProduct = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sharing is optional; cancelling the share sheet needs no error UI.
    }
  };

  return (
    <div className="bg-[#FBF1D9] py-5 sm:py-16">
      <div className="page-shell max-w-5xl mx-auto">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1F4D2B] hover:text-[#6B1B2A]"
        >
          <i
            className={`fas ${isAr ? "fa-arrow-right" : "fa-arrow-left"}`}
            aria-hidden="true"
          />
          <span>{isAr ? "العودة إلى المنتجات" : "Back to products"}</span>
        </Link>

        <article className="mt-4 grid overflow-hidden rounded-2xl border border-[#E8A317]/60 bg-[#FFFDF7] shadow-sm sm:mt-6 sm:rounded-3xl sm:border-2 md:grid-cols-2">
          <div className="border-b border-[#E8A317]/30 bg-[#FBF8EF] md:border-b-0 md:border-e">
            <div className="relative aspect-[4/3.4] w-full overflow-hidden sm:aspect-square">
              {activeImage ? (
                <ProgressiveImage
                  src={activeImage}
                  alt={product.titleAr}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full object-cover object-center sm:object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#B87A14]">
                  <i className="fas fa-image text-4xl" aria-hidden="true" />
                </div>
              )}
              {badge && (
                <span className="absolute start-4 top-4 hidden rounded-full border border-[#E8A317]/60 bg-[#1F4D2B] px-3 py-1 text-xs font-bold text-[#FBF1D9] sm:block">
                  {badge}
                </span>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto border-t border-[#E8A317]/30">
                {gallery.map((imageUrl, index) => (
                  <button
                    key={`${imageUrl}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(imageUrl)}
                    className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                      activeImage === imageUrl
                        ? "border-[#1F4D2B]"
                        : "border-transparent opacity-75"
                    }`}
                    aria-label={`${title} ${index + 1}`}
                  >
                    <ProgressiveImage
                      src={imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col p-4 sm:p-8">
            <h1 className="font-display text-[22px] font-bold leading-snug text-[#1F4D2B] sm:text-3xl">
              {title}
            </h1>
            <div className="mt-3 flex items-center justify-between gap-3 sm:mt-5 sm:flex-col sm:items-start">
              {subtitle && (
                <p className="text-sm font-bold text-[#6B1B2A]">{subtitle}</p>
              )}
              <div className="inline-flex shrink-0 items-baseline gap-2 rounded-lg border border-[#E8A317]/50 bg-[#FBF1D9] px-3 py-1 shadow-sm sm:mt-3 sm:rounded-xl sm:px-4 sm:py-2">
                <span className="font-display text-xl font-extrabold leading-tight text-[#5A1622] sm:text-3xl">
                  {Number(product.priceEgp || 0)} {isAr ? "ج.م" : "EGP"}
                </span>
              </div>
            </div>
            <p className="mt-3.5 text-sm font-medium leading-7 text-[#1F4D2B] sm:mt-5 sm:text-[15px] sm:leading-8">
              {description}
            </p>
            {Array.isArray(highlights) && highlights.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-[#E8A317]/25 pt-3.5 sm:mt-5 sm:space-y-2.5 sm:pt-4">
                {highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1F4D2B] sm:text-sm"
                  >
                    <i
                      className="fas fa-check-circle text-[#1F4D2B] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto flex gap-2.5 pt-5 sm:flex-row sm:gap-3 sm:pt-8">
              <button
                type="button"
                onClick={addToCart}
                className="btn-primary flex-1 justify-center text-sm"
              >
                <i className="fas fa-cart-plus" aria-hidden="true" />
                <span>
                  {added
                    ? isAr
                      ? "تمت الإضافة ✓"
                      : "Added ✓"
                    : isAr
                      ? "أضف للسلة"
                      : "Add to cart"}
                </span>
              </button>
              <button
                type="button"
                onClick={shareProduct}
                className="btn-secondary flex-1 justify-center text-sm sm:flex-none"
              >
                <i className="fas fa-share-alt" aria-hidden="true" />
                <span>
                  {copied
                    ? isAr
                      ? "تم نسخ الرابط ✓"
                      : "Link copied ✓"
                    : isAr
                      ? "مشاركة المنتج"
                      : "Share product"}
                </span>
              </button>
            </div>
          </div>
        </article>
      </div>
      <AddedToCartToast title={addedToast} isAr={isAr} />
    </div>
  );
}
