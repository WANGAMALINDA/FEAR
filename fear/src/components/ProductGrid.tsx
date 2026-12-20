import { useState } from "react";
import { products } from "../data/products";
import type { Category } from "../types";
import ProductCard from "./ProductCard";

const CATALOGUES: Array<{
  category: Category;
  title: string;
  description: string;
}> = [
  {
    category: "Hoodie",
    title: "Premium Hoodies",
    description: "Heavyweight layers with artwork that stays with you.",
  },
  {
    category: "Tee",
    title: "Graphic Tees",
    description: "Everyday cuts. Distinctive prints. Made to be worn your way.",
  },
  {
    category: "Vest",
    title: "Statement Vests",
    description: "A stripped-back layer with unmistakable FEAR energy.",
  },
];

const PANEL_COLORS = ["bg-[#ded8d1]", "bg-[#d5d4d0]", "bg-[#d9c7b9]"];

export default function ProductGrid() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const collection = CATALOGUES.find(
    (catalogue) => catalogue.category === selectedCategory,
  );
  const visibleProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : [];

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
            {collection ? collection.title : "Shop the collections"}
          </h2>
        </div>
        {collection && (
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="border-b border-ink pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-opacity hover:opacity-60"
          >
            All collections
          </button>
        )}
      </div>

      {collection ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
          {visibleProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {CATALOGUES.map((catalogue, index) => {
            const cover = products.find(
              (product) => product.category === catalogue.category,
            );
            const count = products.filter(
              (product) => product.category === catalogue.category,
            ).length;

            return (
              <button
                key={catalogue.category}
                type="button"
                onClick={() => setSelectedCategory(catalogue.category)}
                aria-label={`Shop ${catalogue.title}`}
                className={`group relative isolate aspect-[0.92] overflow-hidden text-left sm:aspect-[0.74] ${PANEL_COLORS[index]} focus-visible:outline-ink`}
              >
                {cover && (
                  <img
                    src={cover.frontImage}
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                )}
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/10 to-black/5 transition-colors group-hover:from-black/85" />
                <span className="absolute left-5 top-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white sm:left-7 sm:top-7">
                  0{index + 1} / 0{CATALOGUES.length} &nbsp;·&nbsp; {count} styles
                </span>
                <span className="absolute bottom-5 left-5 right-5 text-white sm:bottom-7 sm:left-7 sm:right-7">
                  <span className="block font-display text-4xl leading-none sm:text-5xl">
                    {catalogue.title}
                  </span>
                  <span className="mt-3 block max-w-xs text-xs leading-relaxed text-white/80 sm:text-sm">
                    {catalogue.description}
                  </span>
                  <span className="mt-6 inline-flex items-center gap-3 border-b border-white/60 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Shop {catalogue.title}
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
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
