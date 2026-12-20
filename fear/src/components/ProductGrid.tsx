import { useState } from "react";
import { getProduct } from "../data/products";
import { useCatalog } from "../context/CatalogContext";
import ProductCard from "./ProductCard";

const CATALOGUES = [
  {
    id: "premium-hoodies",
    title: "Premium Hoodies",
    description: "Heavyweight layers with artwork that stays with you.",
    coverProductId: "bench-hoodie-black",
    productIds: ["requiem-hoodie-black", "monarch-hoodie-black", "bench-hoodie-black"],
  },
  {
    id: "graphic-tees",
    title: "Graphic Tees",
    description: "Everyday cuts. Distinctive prints. Made to be worn your way.",
    coverProductId: "vessel-tee-black",
    productIds: [],
  },
  {
    id: "statement-vests",
    title: "Statement Vests",
    description: "A stripped-back layer with unmistakable FEAR energy.",
    coverProductId: "requiem-vest-black",
    productIds: ["requiem-vest-black"],
  },
  {
    id: "requiem",
    title: "Requiem Collection",
    description: "One signature artwork across hoodies, tees and layers.",
    coverProductId: "requiem-hoodie-black",
    productIds: [
      "requiem-hoodie-black",
      "requiem-vest-black",
      "requiem-tee-black",
      "requiem-tee-grey",
    ],
  },
  {
    id: "vessel",
    title: "Vessel Tees",
    description: "The Vessel graphic in three distinct colorways.",
    coverProductId: "vessel-tee-black",
    productIds: ["vessel-tee-black", "vessel-tee-brown", "vessel-tee-grey"],
  },
  {
    id: "monarch",
    title: "Monarch Collection",
    description: "Butterflies in flight across tees and heavyweight layers.",
    coverProductId: "monarch-hoodie-black",
    productIds: ["monarch-tee-black", "monarch-hoodie-black"],
  },
];

const PANEL_COLORS = [
  "bg-[#ded8d1]",
  "bg-[#d5d4d0]",
  "bg-[#d9c7b9]",
  "bg-[#d1d0cc]",
];

export default function ProductGrid({
  showAllProducts,
  onShowCatalogues,
}: {
  showAllProducts: boolean;
  onShowCatalogues: () => void;
}) {
  const { products } = useCatalog();
  const [selectedCatalogue, setSelectedCatalogue] = useState<string | null>(null);
  const catalogues = CATALOGUES.map((catalogue) => {
    if (catalogue.id === "premium-hoodies") {
      return {
        ...catalogue,
        productIds: products
          .filter((product) => product.category === "Hoodie")
          .map((product) => product.id),
      };
    }
    if (catalogue.id === "graphic-tees") {
      return {
        ...catalogue,
        productIds: products
          .filter((product) => product.category === "Tee")
          .map((product) => product.id),
      };
    }
    if (catalogue.id === "statement-vests") {
      return {
        ...catalogue,
        productIds: products
          .filter((product) => product.category === "Vest")
          .map((product) => product.id),
      };
    }
    return catalogue;
  });
  const collection = catalogues.find(
    (catalogue) => catalogue.id === selectedCatalogue,
  );
  const visibleProducts = collection
    ? products.filter((product) => collection.productIds.includes(product.id))
    : products;
  const showingProducts = showAllProducts || Boolean(collection);

  return (
    <section
      id="catalog"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-hairline pb-5 sm:mb-10">
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            The edit
          </p>
          <h2 className="text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
            {collection?.title ??
              (showAllProducts ? "All products" : "Shop the collections")}
          </h2>
        </div>
        {showingProducts && (
          <button
            type="button"
            onClick={() => {
              setSelectedCatalogue(null);
              onShowCatalogues();
            }}
            className="border-b border-ink pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-opacity hover:opacity-60"
          >
            All collections
          </button>
        )}
      </div>

      {showingProducts ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
          {visibleProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              showPrice={false}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {catalogues.map((catalogue, index) => {
            const cover = getProduct(catalogue.coverProductId);

            return (
              <button
                key={catalogue.id}
                type="button"
                onClick={() => setSelectedCatalogue(catalogue.id)}
                aria-label={`Shop ${catalogue.title}`}
                className={`group relative isolate aspect-[0.92] overflow-hidden rounded-2xl text-left ring-1 ring-inset ring-ink/10 transition duration-500 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 sm:aspect-[0.74] ${PANEL_COLORS[index % PANEL_COLORS.length]}`}
              >
                {cover && (
                  <img
                    src={cover.frontImage}
                    alt=""
                    className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                )}
                <span className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/10 to-black/5 transition-colors group-hover:from-black/85" />
                <span className="absolute left-5 top-5 z-20 text-[10px] font-semibold uppercase tracking-[0.18em] text-white sm:left-7 sm:top-7">
                  {String(index + 1).padStart(2, "0")} / {String(CATALOGUES.length).padStart(2, "0")} &nbsp;·&nbsp; {catalogue.productIds.length} styles
                </span>
                <span className="absolute bottom-5 left-5 right-5 z-20 text-white sm:bottom-7 sm:left-7 sm:right-7">
                  <span className="block font-display text-4xl leading-none sm:text-5xl">
                    {catalogue.title}
                  </span>
                  <span className="mt-3 block max-w-xs text-xs leading-relaxed text-white/80 sm:text-sm">
                    {catalogue.description}
                  </span>
                  <span className="mt-6 inline-flex items-center gap-3 border-b border-white/60 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Shop {catalogue.title}
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
