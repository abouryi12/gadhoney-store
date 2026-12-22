import { useEffect, useRef, useState } from "react";

type ImageLoading = "eager" | "lazy";
type ImageFetchPriority = "high" | "low" | "auto";

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: ImageLoading;
  fetchPriority?: ImageFetchPriority;
  onClick?: () => void;
}

/** Keeps the image area polished while a remote product image is downloading. */
export default function ProgressiveImage({
  src,
  alt,
  className = "",
  loading = "lazy",
  fetchPriority = "auto",
  onClick,
}: ProgressiveImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    // A browser-cached image can already be complete before React receives
    // the load event; do not leave it hidden behind the skeleton.
    setIsLoaded(Boolean(image?.complete && image.naturalWidth > 0));
    setHasError(Boolean(image?.complete && image.naturalWidth === 0));
  }, [src]);

  return (
    <>
      {!isLoaded && !hasError && (
        <span className="image-loading-skeleton absolute inset-0" aria-hidden="true" />
      )}
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        loading={loading}
        {...({ fetchPriority } as Record<string, string>)}
        decoding="async"
        onClick={onClick}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`${className} image-loading-media ${isLoaded ? "is-loaded" : ""} ${
          hasError ? "is-hidden" : ""
        }`}
      />
      {hasError && (
        <span className="absolute inset-0 flex items-center justify-center text-[#B87A14]" aria-label="Image unavailable">
          <i className="fas fa-image text-3xl" aria-hidden="true" />
        </span>
      )}
    </>
  );
}
