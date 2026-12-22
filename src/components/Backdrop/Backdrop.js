import { img_1280, img_780 } from "../../config/config";

/**
 * Full-bleed backdrop image for hero sections. A real <img> (not a CSS
 * background) so the browser discovers it in the HTML and can prioritise it,
 * with sized TMDB variants instead of the multi-megabyte "original".
 * The parent must be position: relative.
 */
export default function Backdrop({
  path,
  priority = false,
  sizes = "(max-width: 1099px) 100vw, 960px",
}) {
  if (!path) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="heroBackdrop"
      src={`${img_780}${path}`}
      srcSet={`${img_780}${path} 780w, ${img_1280}${path} 1280w`}
      sizes={sizes}
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
    />
  );
}
