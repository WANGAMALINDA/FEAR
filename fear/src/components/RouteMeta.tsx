import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext";
import { getProduct } from "../data/products";
import { SITE_URL } from "../data/site";

interface PageMetadata {
  title: string;
  description: string;
  indexable: boolean;
}

const DEFAULT_METADATA: PageMetadata = {
  title: "FEAR Clothing | Graphic Tees, Hoodies & Streetwear",
  description:
    "Explore FEAR streetwear: graphic tees, heavyweight hoodies, vests and small-run collections.",
  indexable: true,
};

function getMetadata(pathname: string): PageMetadata {
  if (pathname === "/") return DEFAULT_METADATA;
  if (pathname === "/faq") {
    return {
      title: "Frequently Asked Questions | FEAR Clothing",
      description:
        "Get answers about FEAR orders, payment, sizing, delivery and tracking.",
      indexable: true,
    };
  }
  if (pathname === "/privacy") {
    return {
      title: "Privacy Policy | FEAR Clothing",
      description: "Learn how FEAR handles account, order and tracking information.",
      indexable: true,
    };
  }
  if (pathname === "/terms") {
    return {
      title: "Terms of Service | FEAR Clothing",
      description: "Review the terms for using the FEAR online store.",
      indexable: true,
    };
  }
  if (pathname === "/login") {
    return {
      title: "Sign in | FEAR Clothing",
      description: "Sign in to your FEAR account to view orders and tracking.",
      indexable: false,
    };
  }
  if (pathname === "/checkout") {
    return {
      title: "Checkout | FEAR Clothing",
      description: "Review your FEAR cart and submit your order.",
      indexable: false,
    };
  }
  if (pathname === "/orders") {
    return {
      title: "Your Orders | FEAR Clothing",
      description: "View your FEAR order history and track current orders.",
      indexable: false,
    };
  }
  if (pathname.startsWith("/track/")) {
    return {
      title: "Order Tracking | FEAR Clothing",
      description: "View the latest status of your FEAR order.",
      indexable: false,
    };
  }

  const productMatch = pathname.match(/^\/product\/([^/]+)$/);
  if (productMatch) {
    const product = getProduct(productMatch[1]);
    if (product) {
      return {
        title: `${product.name} — ${product.colorway} | FEAR Clothing`,
        description: product.description,
        indexable: true,
      };
    }
    return {
      title: `${productMatch[1].replace(/-/g, " ")} | FEAR Clothing`,
      description: "This FEAR product could not be found.",
      indexable: false,
    };
  }

  const pathName = pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/[-_]/g, " ");
  return {
    title: pathName
      ? `Page not found: ${pathName} | FEAR Clothing`
      : "Page not found | FEAR Clothing",
    description: pathName
      ? `The FEAR page “${pathName}” could not be found.`
      : "The requested FEAR page could not be found.",
    indexable: false,
  };
}

function updateMeta(name: string, content: string, property = false) {
  const attribute = property ? "property" : "name";
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${name}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.append(element);
  }
  element.content = content;
}

function updateCanonical(href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.append(element);
  }
  element.href = href;
}

export default function RouteMeta() {
  const { pathname } = useLocation();
  const { products } = useCatalog();
  const metadata = getMetadata(pathname);
  const canonicalUrl = new URL(pathname.replace(/^\/+/, ""), SITE_URL).toString();

  useEffect(() => {
    document.title = metadata.title;
    updateMeta("description", metadata.description);
    updateMeta("robots", metadata.indexable ? "index,follow" : "noindex,nofollow");
    updateMeta("og:title", metadata.title, true);
    updateMeta("og:description", metadata.description, true);
    updateMeta("og:url", canonicalUrl, true);
    updateMeta("twitter:title", metadata.title);
    updateMeta("twitter:description", metadata.description);
    updateCanonical(canonicalUrl);
  }, [canonicalUrl, metadata.description, metadata.indexable, metadata.title, products]);

  return null;
}
