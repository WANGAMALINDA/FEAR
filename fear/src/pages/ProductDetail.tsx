import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CURRENCY } from "../data/products";
import { useCatalog } from "../context/CatalogContext";
import type { Size } from "../types";
import { useCart } from "../context/CartContext";
import ShareLinks from "../components/ShareLinks";

const SIZE_ACCENT = "bg-accent-2";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, loading } = useCatalog();
  const product = id ? products.find((item) => item.id === id) : undefined;
  const { addLine } = useCart();

  const [size, setSize] = useState<Size | null>(null);
  const [added, setAdded] = useState(false);

  if (!product && loading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-24 text-center sm:px-8" role="status">
        Loading product…
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-24 text-center sm:px-8">
        <p className="text-ink">That item isn't in the catalog.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-muted underline">
          Back to shop
        </Link>
      </main>
    );
  }

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const handleAddToCart = () => {
    if (!size) return;
    addLine(product.id, size);
    setAdded(true);
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-8 rounded-full px-4 py-1.5 text-sm font-semibold text-ink underline underline-offset-4 hover:bg-ink hover:text-canvas"
      >
        ← Back
      </button>

      <article className="grid gap-10 md:grid-cols-2">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-1 md:grid-cols-2" aria-label="Product images">
          <figure className="relative col-span-2 overflow-hidden rounded-2xl bg-accent-3 sm:col-span-1">
            <img
              src={product.frontImage}
              alt={`${product.colorway} ${product.name}, front view`}
              className="h-full w-full object-cover"
            />
          </figure>
          {product.backImage !== product.frontImage && (
            <figure className="relative col-span-2 overflow-hidden rounded-2xl bg-accent-4 sm:col-span-1">
              <img
                src={product.backImage}
                alt={`${product.colorway} ${product.name}, back view`}
                className="h-full w-full object-cover"
              />
            </figure>
          )}
        </section>

        <section aria-labelledby="product-title">
          <h1 id="product-title" className="font-display text-3xl text-ink">{product.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {product.colorway} · {product.category}
          </p>
          <p className="mt-4 text-lg font-semibold text-accent">
            {CURRENCY}
            {product.price}
          </p>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
            {product.description}
          </p>
          <ShareLinks title={`${product.name} — ${product.colorway} | FEAR Clothing`} />

          <fieldset className="mt-8">
            <p className="mb-3 text-sm font-semibold text-ink">Size</p>
            <div className="flex gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSize(s);
                    setAdded(false);
                  }}
                  className={`h-10 w-12 rounded-full bg-surface text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
                    size === s ? `${SIZE_ACCENT} text-white` : "text-ink"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!size}
            className="mt-8 w-full rounded-full bg-ink py-3 text-sm font-semibold text-canvas transition-transform enabled:hover:-translate-y-0.5 enabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-10"
          >
            {added ? "Added to cart" : size ? "Add to cart" : "Select a size"}
          </button>

          {added && (
            <p className="mt-3 text-xs text-muted">
              In your cart.{" "}
              <Link to="/checkout" className="font-semibold text-accent underline">
                Go to checkout
              </Link>
            </p>
          )}
        </section>
      </article>

      {related.length > 0 && (
        <aside className="mt-20 pt-10" aria-labelledby="related-products-title">
          <h2 id="related-products-title" className="mb-6 font-display text-2xl text-ink">
            More {product.category.toLowerCase()}s
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {related.map((p, i) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="group block overflow-hidden rounded-2xl transition-transform hover:-translate-y-1"
              >
                <figure
                  className={`aspect-[3/4] overflow-hidden ${
                    ["bg-accent-3", "bg-accent-4", "bg-accent-2"][i % 3]
                  }`}
                >
                  <img
                    src={p.frontImage}
                    alt={`${p.colorway} ${p.name}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </figure>
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-ink">{p.name}</p>
                  <p className="text-xs text-muted">{p.colorway}</p>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      )}
    </main>
  );
}
