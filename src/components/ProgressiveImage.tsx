import { useEffect, useState } from "react";

type ImageLoading = "eager" | "lazy";

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: ImageLoading;
  onClick?: () => void;
}

/** Keeps the image area polished while a remote product image is downloading. */
export default function ProgressiveImage({
  src,
  alt,
  className = "",
  loading = "lazy",
  onClick,
}: ProgressiveImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  return (
    <>
      {!isLoaded && !hasError && (
        <span className="image-loading-skeleton absolute inset-0" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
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
