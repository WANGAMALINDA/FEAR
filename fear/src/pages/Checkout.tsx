import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getProduct, CURRENCY } from "../data/products";
import { CONTACT_NUMBERS } from "../data/site";
import { formatOrderMessage, buildWhatsAppLink } from "../lib/order";

const SEND_BUTTON_COLORS = ["bg-accent", "bg-accent-2"];

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const detailsComplete = name.trim() && phone.trim() && address.trim();

  if (lines.length === 0 && !submitted) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-24 text-center sm:px-8">
        <p className="text-ink">Your cart is empty.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-muted underline">
          Back to shop
        </Link>
      </div>
    );
  }

  const message = formatOrderMessage(
    lines,
    { name, phone, address, notes },
    subtotal
  );

  const handleSend = (targetNumber: string) => {
    if (!detailsComplete) return;
    window.open(buildWhatsAppLink(targetNumber, message), "_blank");
    setSubmitted(true);
    clear();
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center sm:px-8">
        <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-accent-3" />
        <h1 className="font-display text-3xl text-ink">Order sent</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Your order details opened in WhatsApp — send that message to
          confirm. We'll reply there to arrange payment and delivery.
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-transform hover:-translate-y-0.5 hover:bg-accent"
        >
          Back to shop
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="font-display text-3xl text-ink">Checkout</h1>
      <p className="mt-2 max-w-lg text-sm text-muted">
        There's no card payment yet — fill in your details, then send the
        order to us on WhatsApp. We'll confirm payment and delivery there.
      </p>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="mb-4 text-sm font-semibold text-ink">Your order</h2>
          <ul className="space-y-3 border-b-2 border-ink pb-4">
            {lines.map((item) => {
              const product = getProduct(item.productId);
              if (!product) return null;
              return (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="flex justify-between text-sm"
                >
                  <span className="text-muted">
                    {product.name} ({product.colorway}), {item.size} × {item.quantity}
                  </span>
                  <span className="font-semibold text-ink">
                    {CURRENCY}
                    {product.price * item.quantity}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span className="font-semibold text-ink">
              {CURRENCY}
              {subtotal}
            </span>
          </div>
        </div>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Full name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Phone number
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Delivery address
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              rows={3}
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <div className="mt-2 flex flex-col gap-2">
            {CONTACT_NUMBERS.map((c, i) => (
              <button
                key={c.number}
                type="button"
                disabled={!detailsComplete}
                onClick={() => handleSend(c.number)}
                className={`rounded-full py-3 text-sm font-semibold text-white transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 ${SEND_BUTTON_COLORS[i % SEND_BUTTON_COLORS.length]}`}
              >
                Send order to {c.label} ({c.number})
              </button>
            ))}
          </div>
          {!detailsComplete && (
            <p className="text-xs text-muted">
              Fill in your name, phone and address to continue.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
