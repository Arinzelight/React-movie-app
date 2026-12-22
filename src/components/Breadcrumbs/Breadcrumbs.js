import Link from "next/link";
import { SITE } from "@/config/config";
import { JsonLd } from "@/lib/seo";

/**
 * Breadcrumb trail + BreadcrumbList JSON-LD (Google shows it in results).
 * items: [{ name, href }], last item is the current page (href optional).
 */
export default function Breadcrumbs({ items }) {
  const trail = [{ name: "Home", href: "/" }, ...items];
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: item.href ? `${SITE.url}${item.href}` : undefined,
          })),
        }}
      />
      <ol>
        {trail.map((item, i) =>
          i === trail.length - 1 ? (
            <li key={i} aria-current="page">
              {item.name}
            </li>
          ) : (
            <li key={i}>
              {item.href ? (
                <Link href={item.href}>{item.name}</Link>
              ) : (
                item.name
              )}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
