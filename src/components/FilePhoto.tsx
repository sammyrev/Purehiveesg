import type { CSSProperties } from "react";

/**
 * Photos are stored in the public S3 folder, so every photo is shown straight from the `src` URL the API returns.
 * There is no per-image API call and no token.
 */

/** A photo shown as a background image. */
export function FileThumb({ src, alt, className, style }: { src: string | null; alt: string; className?: string; style?: CSSProperties }) {
  return <span className={className} role="img" aria-label={alt} style={{ ...style, ...(src ? { backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }} />;
}

/** A photo as a normal image element (for layouts that style <img>). Lazy-loaded so long lists stay light. */
export function FileImg({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- photos come from S3 at their own URLs; Next image optimisation is not wanted here.
  return src ? <img className={className} src={src} alt={alt} loading="lazy" decoding="async" /> : <span className={className} role="img" aria-label={alt} />;
}
