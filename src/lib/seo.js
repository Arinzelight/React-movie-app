/** Shortens text to a meta-description friendly length on a word boundary. */
export function truncate(text = "", max = 160) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Renders a JSON-LD block. Escapes "<" so the data can't close the tag. */
export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * Pages with almost nothing on them. Google judges a site partly by its
 * weakest pages, so these stay out of the index (links are still followed).
 */
export const NOINDEX = { index: false, follow: true };

export const isNumericId = (id) => /^\d{1,10}$/.test(String(id));
