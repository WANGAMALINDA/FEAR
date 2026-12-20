import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getProduct, CURRENCY } from "../data/products";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { lines, updateQuantity, removeLine, subtotal } = useCart();

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-ink/50 transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l-2 border-ink bg-canvas transition-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Cart"
      >
        <div className="flex items-center justify-between border-b-2 border-ink px-5 py-4">
          <h2 className="font-display text-xl text-ink">Cart</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold text-ink hover:bg-ink hover:text-canvas"
            aria-label="Close cart"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <p className="text-sm text-muted">
              Nothing in your cart yet. Add something from the catalog.
            </p>
          ) : (
            <ul className="space-y-5">
              {lines.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <li key={`${item.productId}-${item.size}`} className="flex gap-3">
                    <img
                      src={product.frontImage}
                      alt={`${product.name}, ${product.colorway}`}
                      className="h-20 w-16 flex-shrink-0 rounded-lg border-2 border-ink object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <p className="text-sm font-semibold text-ink">{product.name}</p>
                      <p className="text-xs text-muted">
                        {product.colorway} · Size {item.size}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-accent-3"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-sm text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-accent-3"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-ink">
                          {CURRENCY}
                          {product.price * item.quantity}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(item.productId, item.size)}
                        className="mt-2 self-start text-xs text-muted underline hover:text-accent-2"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t-2 border-ink px-5 py-4">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold text-ink">
                {CURRENCY}
                {subtotal}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={onClose}
              className="block w-full rounded-full bg-ink py-3 text-center text-sm font-semibold text-canvas transition-transform hover:-translate-y-0.5 hover:bg-accent"
            >
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
