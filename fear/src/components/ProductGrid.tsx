import { useState } from "react";
import { products } from "../data/products";
import type { Category } from "../types";
import ProductCard from "./ProductCard";

const FILTERS: Array<{ label: string; value: Category | "All"; color: string }> = [
  { label: "All", value: "All", color: "bg-ink text-canvas" },
  { label: "Tees", value: "Tee", color: "bg-accent text-white" },
  { label: "Hoodies", value: "Hoodie", color: "bg-accent-2 text-white" },
  { label: "Vests", value: "Vest", color: "bg-accent-4 text-ink" },
];

export default function ProductGrid() {
  const [filter, setFilter] = useState<Category | "All">("All");

  const visible =
    filter === "All" ? products : products.filter((p) => p.category === filter);

  return (
    <section id="catalog" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-hairline pb-5">
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">The edit</p>
          <h2 className="text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">New arrivals</h2>
        </div>
        <div className="flex flex-wrap gap-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={`border-b pb-1 transition-colors ${
                  active ? "border-ink text-ink" : "border-transparent hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
        {visible.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
    </section>
  );
}
