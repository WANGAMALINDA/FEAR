import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getProduct, CURRENCY } from "../data/products";
import { getSupabaseClient } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import AuthModal from "../components/AuthModal";
import LoadingSkeleton from "../components/LoadingSkeleton";

interface CreateOrderResponse {
  trackingUrl: string;
  orderNumber: number | string;
}

function getOrderErrorMessage(error: unknown) {
  if (
    error instanceof Error &&
    error.message.includes("Failed to send a request to the Edge Function")
  ) {
    return "Could not reach the order service. Deploy the create-order Edge Function and check your connection.";
  }

  return error instanceof Error
    ? error.message
    : "The order could not be saved. Please try again.";
}

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { user, profile, authError, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [orderNumber, setOrderNumber] = useState<number | string | null>(null);

  const customerName = (name ?? profile?.full_name ?? "").trim();
  const customerPhone = (phone ?? profile?.phone ?? "").trim();
  const detailsComplete = customerName && customerPhone && address.trim();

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

  if (authLoading) {
    return (
      <div
        className="mx-auto max-w-xl space-y-4 px-5 py-20"
        role="status"
        aria-label="Checking your account"
        aria-busy="true"
      >
        <LoadingSkeleton className="h-8 w-44" />
        <LoadingSkeleton className="h-4 w-full max-w-sm" />
        <LoadingSkeleton className="h-4 w-3/4" />
      </div>
    );
  }

  if (!user) return <AuthModal />;

  const handleSubmitOrder = async () => {
    if (!detailsComplete || isSubmitting) return;

    setIsSubmitting(true);
    setOrderError("");

    try {
      const { data, error } = await getSupabaseClient().functions.invoke<CreateOrderResponse>(
        "create-order",
        {
          body: {
            customer: {
              name: customerName,
              phone: customerPhone,
              address: address.trim(),
              notes: notes.trim(),
            },
            items: lines.map((line) => ({
              product_slug: line.productId,
              size: line.size,
              quantity: line.quantity,
            })),
          },
        },
      );

      if (error) throw new Error(error.message);
      if (!data?.trackingUrl || !data.orderNumber) {
        throw new Error("The order service returned an incomplete response.");
      }

      setTrackingUrl(data.trackingUrl);
      setOrderNumber(data.orderNumber);
      setSubmitted(true);
      clear();
    } catch (error) {
      setOrderError(getOrderErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center sm:px-8">
        <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-accent-3" />
        <h1 className="font-display text-3xl text-ink">Order placed</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Your order has been saved. We’ll update its status as it is prepared
          and delivered.
        </p>
        {orderNumber && (
          <p className="mt-4 text-sm font-semibold text-ink">
            Order #{orderNumber}
          </p>
        )}
        {trackingUrl && (
          <a
            href={trackingUrl}
            className="mt-5 inline-block text-sm font-semibold text-ink underline underline-offset-4"
          >
            Track your order
          </a>
        )}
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
        There’s no card payment yet. Place your order and use its tracking link
        to follow updates.
      </p>
      {authError && (
        <p role="alert" className="mt-4 text-sm text-accent">
          {authError}
        </p>
      )}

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
          aria-busy={isSubmitting}
        >
          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Full name
            <input
              type="text"
              value={name ?? profile?.full_name ?? ""}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
              autoComplete="name"
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Phone number
            <input
              type="tel"
              value={phone ?? profile?.phone ?? ""}
              onChange={(e) => setPhone(e.target.value)}
              required
              maxLength={40}
              autoComplete="tel"
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Delivery address
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              maxLength={1000}
              autoComplete="street-address"
              rows={3}
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-muted">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
              rows={2}
              className="rounded-xl border-2 border-hairline bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
            />
          </label>

          <div className="mt-2 flex flex-col gap-2">
            {orderError && (
              <p role="alert" className="text-sm text-accent">
                {orderError}
              </p>
            )}
            <button
              type="button"
              disabled={!detailsComplete || isSubmitting}
              onClick={handleSubmitOrder}
              className="rounded-full bg-accent py-3 text-sm font-semibold text-white transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? "Saving your order..." : "Place order"}
            </button>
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
