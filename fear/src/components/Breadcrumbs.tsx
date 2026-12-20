import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext";
import { getProduct } from "../data/products";
import { SITE_URL } from "../data/site";

interface BreadcrumbItem {
  label: string;
  to?: string;
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  if (pathname === "/") return [];

  const items: BreadcrumbItem[] = [{ label: "Home", to: "/" }];
  const productMatch = pathname.match(/^\/product\/([^/]+)$/);
  if (productMatch) {
    const product = getProduct(productMatch[1]);
    items.push({ label: "Shop", to: "/#catalog" });
    items.push({ label: product?.name ?? "Product" });
    return items;
  }

  const pageLabels: Record<string, string> = {
    "/faq": "FAQ",
    "/privacy": "Privacy",
    "/terms": "Terms",
    "/checkout": "Checkout",
    "/login": "Sign in",
    "/orders": "Orders",
  };
  if (pathname.startsWith("/track/")) {
    items.push({ label: "Order tracking" });
  } else if (pageLabels[pathname]) {
    items.push({ label: pageLabels[pathname] });
  } else {
    items.push({ label: "Page not found" });
  }
  return items;
}

function breadcrumbUrl(item: BreadcrumbItem, pathname: string) {
  const path = item.to?.replace(/^\/+/, "") ?? pathname.replace(/^\/+/, "");
  return new URL(path, SITE_URL).toString();
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const { products } = useCatalog();
  const items = getBreadcrumbs(pathname);

  useEffect(() => {
    const schemaItems = getBreadcrumbs(pathname);
    const schemaId = "fear-breadcrumb-schema";
    const existing = document.querySelector<HTMLScriptElement>(
      `script#${schemaId}`,
    );
    if (schemaItems.length < 2) {
      existing?.remove();
      return;
    }

    const schema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: schemaItems.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item: breadcrumbUrl(item, pathname),
      })),
    };
    const script = existing ?? document.createElement("script");
    script.id = schemaId;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    if (!existing) document.head.append(script);

    return () => {
      document.getElementById(schemaId)?.remove();
    };
  }, [pathname, products]);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8"
    >
      <ol className="flex flex-wrap items-center gap-2 text-xs text-muted">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.to ? (
              <Link
                to={item.to}
                className="underline decoration-hairline underline-offset-4 transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
