import { useEffect, useRef, useState } from "react";
import type { ImgHTMLAttributes } from "react";

/**
 * An image that removes itself if it fails to load, revealing the artwork drawn behind it.
 * Also catches failures that happen before the page's script starts (prerendered pages).
 */
export function FallbackImage({ alt, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { readonly alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true);
  }, []);

  if (failed) return null;
  return (
    <img
      ref={ref}
      alt={alt}
      onError={() => {
        setFailed(true);
      }}
      {...rest}
    />
  );
}
