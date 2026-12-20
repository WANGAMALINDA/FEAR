import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { useAuth } from "../context/AuthContext";
import { getSupabaseClient } from "../lib/supabase";

interface OrderItem {
  id: string;
  product_name: string;
  colorway: string;
  size: string;
  quantity: number;
  unit_price_minor: number;
  line_total_minor: number;
}

interface OrderSummary {
  id: string;
  order_number: number | string;
  status: string;
  payment_status: string;
  created_at: string;
  currency: string;
  total_minor: number;
  order_items: OrderItem[];
}

function formatPrice(amountMinor: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amountMinor / 100);
}

function formatLabel(value: string) {
  return value.replace(/_/g, " ");
}

export default function Orders() {
  const {
    user,
    profile,
    authError,
    loading: authLoading,
    signOut,
  } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;

    const fetchOrders = async () => {
      try {
        const { data, error: queryError } = await getSupabaseClient()
          .from("orders")
          .select(
            "id, order_number, status, payment_status, created_at, currency, total_minor, order_items(id, product_name, colorway, size, quantity, unit_price_minor, line_total_minor)",
          )
          .eq("customer_user_id", user.id)
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) {
          setOrders((data ?? []) as OrderSummary[]);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Your order history could not be loaded.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          setLoadedUserId(user.id);
        }
      }
    };

    void fetchOrders();
    return () => {
      active = false;
    };
  }, [authLoading, refreshKey, user]);

  const handleSignOut = async () => {
    const signOutError = await signOut();
    if (signOutError) setError(signOutError);
  };

  const handleReload = () => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  };
  const ordersLoading = loading || loadedUserId !== user?.id;

  if (authLoading) {
    return (
      <section
        className="mx-auto max-w-4xl space-y-5 px-5 py-20 sm:px-8"
        role="status"
        aria-label="Loading your account"
        aria-busy="true"
      >
        <LoadingSkeleton className="h-3 w-32" />
        <LoadingSkeleton className="h-10 w-56" />
        <LoadingSkeleton className="h-4 w-40" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl px-5 py-16 sm:px-8 lg:py-24">
        <AuthForm />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            {profile?.full_name ? `Hi, ${profile.full_name}` : "Your account"}
          </p>
          <h1 className="mt-2 font-display text-4xl text-ink">Your orders</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink"
        >
          Sign out
        </button>
      </div>

      {(error || authError) && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-hairline bg-surface p-4">
          <p role="alert" className="text-sm text-accent">
            {error || authError}
          </p>
          {error && (
            <button
              type="button"
              onClick={handleReload}
              className="text-sm font-semibold text-ink underline underline-offset-4"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {ordersLoading ? (
        <div
          className="mt-10 space-y-5"
          role="status"
          aria-label="Loading your orders"
          aria-busy="true"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="space-y-5 border border-hairline bg-surface p-5 sm:p-7"
            >
              <div className="flex items-start justify-between gap-5">
                <div className="space-y-2">
                  <LoadingSkeleton className="h-3 w-24" />
                  <LoadingSkeleton className="h-4 w-32" />
                </div>
                <LoadingSkeleton className="h-7 w-24 rounded-full" />
              </div>
              <div className="space-y-2 border-t border-hairline pt-5">
                <LoadingSkeleton className="h-4 w-full max-w-xs" />
                <LoadingSkeleton className="h-4 w-2/3" />
              </div>
              <LoadingSkeleton className="h-10 w-32 rounded-full" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 border border-hairline bg-surface p-7">
          <p className="text-sm text-muted">You have not placed any orders yet.</p>
          <Link
            to="/#catalog"
            className="mt-4 inline-block text-sm font-semibold text-ink underline underline-offset-4"
          >
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="border border-hairline bg-surface p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-5 border-b border-hairline pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-muted">
                    Order #{order.order_number}
                  </p>
                  <time className="mt-1 block text-sm text-ink">
                    {new Date(order.created_at).toLocaleDateString()}
                  </time>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.08em]">
                  <span className="rounded-full bg-ink px-3 py-1.5 text-canvas">
                    {formatLabel(order.status)}
                  </span>
                  <span className="rounded-full border border-hairline px-3 py-1.5 text-muted">
                    Payment: {formatLabel(order.payment_status)}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 py-5">
                {order.order_items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap justify-between gap-2 text-sm"
                  >
                    <span className="text-muted">
                      {item.product_name} ({item.colorway}), {item.size} ×{" "}
                      {item.quantity}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatPrice(item.line_total_minor, order.currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
                <p className="text-sm font-semibold text-ink">
                  Total: {formatPrice(order.total_minor, order.currency)}
                </p>
                <Link
                  to={`/track/order/${order.id}`}
                  className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:opacity-80"
                >
                  Track order
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
