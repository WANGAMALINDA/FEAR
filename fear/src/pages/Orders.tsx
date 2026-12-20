import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import LoadingSkeleton from "../components/LoadingSkeleton";
import OrderActions from "../components/OrderActions";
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
  order_status_events: {
    status: string;
    created_at: string;
  }[];
  order_return_requests: {
    id: string;
    order_item_id: string;
    quantity: number;
    reason: string;
    requested_resolution: string;
    status: string;
    created_at: string;
  }[];
}

interface OrderStatusEventRecord {
  order_id: string;
  status: string;
  created_at: string;
}

interface ReturnRequestRecord {
  id: string;
  order_id: string;
  order_item_id: string;
  quantity: number;
  reason: string;
  requested_resolution: string;
  status: string;
  created_at: string;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return fallback;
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
  const [actionsError, setActionsError] = useState("");
  const [visibleCount, setVisibleCount] = useState(4);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;

    const fetchOrders = async () => {
      try {
        const client = getSupabaseClient();
        const { data, error: queryError } = await client
          .from("orders")
          .select(
            "id, order_number, status, payment_status, created_at, currency, total_minor, order_items(id, product_name, colorway, size, quantity, unit_price_minor, line_total_minor)",
          )
          .eq("customer_user_id", user.id)
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;

        const baseOrders = data ?? [];
        let actionDataError = "";
        let statusEvents: OrderStatusEventRecord[] = [];
        let returnRequests: ReturnRequestRecord[] = [];
        let hiddenOrderIds: string[] = [];

        if (baseOrders.length > 0) {
          const orderIds = baseOrders.map((order) => order.id);
          const [eventsResult, returnsResult, hiddenOrdersResult] =
            await Promise.all([
              client
                .from("order_status_events")
                .select("order_id, status, created_at")
                .in("order_id", orderIds),
              client
                .from("order_return_requests")
                .select(
                  "id, order_id, order_item_id, quantity, reason, requested_resolution, status, created_at",
                )
                .in("order_id", orderIds),
              client
                .from("customer_hidden_orders")
                .select("order_id")
                .eq("customer_user_id", user.id),
            ]);

          if (hiddenOrdersResult.data) {
            hiddenOrderIds = hiddenOrdersResult.data.map(
              (hiddenOrder) => hiddenOrder.order_id,
            );
          }

          if (
            eventsResult.error ||
            returnsResult.error ||
            hiddenOrdersResult.error
          ) {
            const failedQuery =
              eventsResult.error ??
              returnsResult.error ??
              hiddenOrdersResult.error;
            console.error(
              "Order actions could not be loaded",
              failedQuery?.code ?? "unknown error",
            );
            actionDataError =
              "Your order history is available, but cancellation, returns, and history removal are temporarily unavailable. Contact FEAR support for help.";
          } else {
            statusEvents = (eventsResult.data ?? []).map((event) => ({
              order_id: event.order_id,
              status: event.status,
              created_at: event.created_at,
            }));
            returnRequests = (returnsResult.data ?? []).map((request) => ({
              id: request.id,
              order_id: request.order_id,
              order_item_id: request.order_item_id,
              quantity: request.quantity,
              reason: request.reason,
              requested_resolution: request.requested_resolution,
              status: request.status,
              created_at: request.created_at,
            }));
          }
        }

        if (active) {
          const hiddenOrderIdSet = new Set(hiddenOrderIds);
          setOrders(
            baseOrders
              .filter((order) => !hiddenOrderIdSet.has(order.id))
              .map((order) => ({
                ...order,
                order_status_events: statusEvents
                  .filter((event) => event.order_id === order.id)
                  .map(({ status, created_at }) => ({ status, created_at })),
                order_return_requests: returnRequests
                  .filter((request) => request.order_id === order.id)
                  .map(
                    ({
                      id,
                      order_item_id,
                      quantity,
                      reason,
                      requested_resolution,
                      status,
                      created_at,
                    }) => ({
                      id,
                      order_item_id,
                      quantity,
                      reason,
                      requested_resolution,
                      status,
                      created_at,
                    }),
                  ),
              })) as OrderSummary[],
          );
          setActionsError(actionDataError);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            getErrorMessage(
              loadError,
              "Your order history could not be loaded.",
            ),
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
    setVisibleCount(4);
    setRefreshKey((current) => current + 1);
  };
  const ordersLoading = loading || loadedUserId !== user?.id;
  const visibleOrders = orders.slice(0, visibleCount);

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

      {actionsError && (
        <p
          role="status"
          className="mt-6 border border-hairline bg-surface p-4 text-sm text-muted"
        >
          {actionsError}
        </p>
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
          <p className="text-sm text-muted">
            There are no orders to show in your history.
          </p>
          <Link
            to="/#catalog"
            className="mt-4 inline-block text-sm font-semibold text-ink underline underline-offset-4"
          >
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          {visibleOrders.map((order) => {
            const deliveredAt =
              order.order_status_events
                .filter((event) =>
                  ["delivered", "fulfilled"].includes(event.status),
                )
                .sort((a, b) => a.created_at.localeCompare(b.created_at))[0]
                ?.created_at ?? null;

            return (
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

                {!actionsError && (
                  <OrderActions
                    orderId={order.id}
                    orderNumber={order.order_number}
                    status={order.status}
                    paymentStatus={order.payment_status}
                    deliveredAt={deliveredAt}
                    items={order.order_items}
                    returnRequests={order.order_return_requests}
                    onChanged={handleReload}
                  />
                )}
              </article>
            );
          })}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-sm text-muted">
              Showing {visibleOrders.length} of {orders.length} orders
            </p>
            {visibleCount < orders.length && (
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((current) =>
                    Math.min(current + 4, orders.length),
                  )
                }
                className="rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink hover:border-ink"
              >
                Show 4 more orders
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
