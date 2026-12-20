import { Link } from "react-router-dom";
import type { Product } from "../types";
import { CURRENCY } from "../data/products";

const PANEL_COLORS = ["bg-[#ded8d1]", "bg-[#d5d4d0]", "bg-[#d9c7b9]", "bg-[#d1d0cc]"] as const;

export default function ProductCard({
  product,
  index = 0,
  showPrice = true,
}: {
  product: Product;
  index?: number;
  showPrice?: boolean;
}) {
  const panelColor = PANEL_COLORS[index % PANEL_COLORS.length];
  const hasBackImage = product.backImage !== product.frontImage;

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block overflow-hidden rounded-xl transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
    >
      <div className={`relative aspect-[0.82] overflow-hidden rounded-xl ${panelColor}`}>
        <img
          src={product.frontImage}
          alt={`${product.name} — ${product.colorway}`}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-in-out ${
            hasBackImage
              ? "group-hover:scale-[1.03] group-hover:opacity-0 group-focus-visible:opacity-0"
              : ""
          }`}
          loading="lazy"
        />
        {hasBackImage && (
          <img
            src={product.backImage}
            alt={`${product.name} — ${product.colorway}, back view`}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-in-out group-hover:opacity-100 group-focus-visible:opacity-100"
            loading="lazy"
          />
        )}
      </div>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <p className="text-sm font-semibold text-ink">{product.name}</p>
          <p className="mt-1 text-xs text-muted">{product.category} / {product.colorway}</p>
        </div>
        {showPrice && (
          <p className="whitespace-nowrap text-sm font-semibold text-ink">
            {CURRENCY}
            {product.price}
          </p>
        )}
      </div>
    </Link>
  );
}
