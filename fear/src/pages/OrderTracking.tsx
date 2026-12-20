import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { useAuth } from "../context/AuthContext";
import { getSupabaseClient } from "../lib/supabase";

type OrderStatus =
  | "pending"
  | "contacted"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "fulfilled"
  | "cancelled";

interface StatusEvent {
  id: number | string;
  status: OrderStatus;
  public_message: string | null;
  created_at: string;
}

interface TrackingDetails {
  orderNumber: number | string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  events: StatusEvent[];
}

interface BroadcastMessage {
  payload?: {
    record?: unknown;
    new?: unknown;
  };
}

const ORDER_STEPS: OrderStatus[] = [
  "pending",
  "contacted",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Order received",
  contacted: "Contacted",
  confirmed: "Confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

function isStatusEvent(value: unknown): value is StatusEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return (
    (typeof event.id === "number" || typeof event.id === "string") &&
    typeof event.status === "string" &&
    event.status in STATUS_LABELS &&
    typeof event.created_at === "string" &&
    (typeof event.public_message === "string" || event.public_message === null)
  );
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return bytesToHex(new Uint8Array(digest));
}

function formatStatus(status: OrderStatus) {
  return STATUS_LABELS[status];
}

export default function OrderTracking() {
  const { orderId = "" } = useParams();
  const { user, loading } = useAuth();

  if (orderId && loading) {
    return (
      <div
        className="mx-auto max-w-3xl space-y-4 px-5 py-20 sm:px-8"
        role="status"
        aria-label="Checking your account"
        aria-busy="true"
      >
        <LoadingSkeleton className="h-8 w-48" />
        <LoadingSkeleton className="h-4 w-64 max-w-full" />
      </div>
    );
  }

  if (orderId && !user) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-24">
        <h1 className="font-display text-4xl text-ink">Sign in to track this order</h1>
        <p className="mt-4 text-sm text-muted">
          This order can only be viewed by the account that placed it.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas"
        >
          Sign in
        </Link>
      </section>
    );
  }

  return <OrderTrackingDetails />;
}

function OrderTrackingDetails() {
  const { token = "", orderId = "" } = useParams();
  const [tracking, setTracking] = useState<TrackingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<ReturnType<typeof getSupabaseClient>["channel"]> | null =
      null;

    const initialize = async () => {
      try {
        const client = getSupabaseClient();
        const refresh = async () => {
          const { data, error: requestError } =
            await client.functions.invoke<TrackingDetails>("track-order", {
              body: orderId ? { orderId } : { token },
            });
          if (requestError) throw new Error(requestError.message);
          if (!data) throw new Error("No tracking details were returned.");
          if (active) {
            setTracking(data);
            setError("");
          }
        };

        await refresh();
        if (!active) return;

        const channelTopic = orderId
          ? `order:${orderId}`
          : `order:${await hashToken(token)}`;
        channel = client
          .channel(channelTopic, { config: { private: true } })
          .on("broadcast", { event: "INSERT" }, (message: BroadcastMessage) => {
            const eventValue =
              message.payload?.record ?? message.payload?.new;
            if (!isStatusEvent(eventValue)) return;

            setTracking((current) => {
              if (!current) return current;
              const events = current.events.some(
                (existing) => existing.id === eventValue.id,
              )
                ? current.events
                : [...current.events, eventValue].sort((a, b) =>
                    a.created_at.localeCompare(b.created_at),
                  );
              return {
                ...current,
                status: eventValue.status,
                updatedAt: eventValue.created_at,
                events,
              };
            });
          })
          .subscribe((status) => {
            if (!active) return;
            setLive(status === "SUBSCRIBED");
            if (status === "SUBSCRIBED") {
              void refresh().catch((refreshError: unknown) => {
                if (active) {
                  setError(
                    refreshError instanceof Error
                      ? refreshError.message
                      : "Tracking is temporarily unavailable.",
                  );
                }
              });
            }
          });
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "This tracking link is invalid or expired.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void initialize();

    return () => {
      active = false;
      if (channel) {
        void getSupabaseClient().removeChannel(channel);
      }
    };
  }, [orderId, token]);

  const statusIndex = tracking
    ? ORDER_STEPS.indexOf(tracking.status === "fulfilled" ? "delivered" : tracking.status)
    : -1;

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        FEAR order tracking
      </p>
      <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">
        Track your order
      </h1>

      {loading && (
        <div
          className="mt-8 space-y-6"
          role="status"
          aria-label="Loading your tracking details"
          aria-busy="true"
        >
          <div className="flex items-end justify-between gap-4 border-b border-hairline pb-5">
            <div className="space-y-2">
              <LoadingSkeleton className="h-3 w-16" />
              <LoadingSkeleton className="h-7 w-32" />
            </div>
            <div className="space-y-2">
              <LoadingSkeleton className="ml-auto h-3 w-24" />
              <LoadingSkeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="space-y-5 pt-2">
            {[0, 1, 2, 3].map((step) => (
              <div key={step} className="flex items-center gap-4">
                <LoadingSkeleton className="h-4 w-4 rounded-full" />
                <LoadingSkeleton className="h-4 w-40 max-w-[80%]" />
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="mt-8 border border-hairline bg-surface p-5">
          <p role="alert" className="text-sm text-ink">
            {error}
          </p>
          <Link
            to="/"
            className="mt-4 inline-block text-sm font-semibold text-ink underline underline-offset-4"
          >
            Back to FEAR
          </Link>
        </div>
      )}

      {!loading && tracking && (
        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-muted">
                Order
              </p>
              <p className="mt-1 text-xl font-semibold text-ink">
                #{tracking.orderNumber}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-[0.12em] text-muted">
                Current status
              </p>
              <p className="mt-1 text-sm font-semibold text-ink" aria-live="polite">
                {formatStatus(tracking.status)}
              </p>
              <p className="mt-1 text-xs text-muted">
                {live ? "Live updates on" : "Updates may take a moment"}
              </p>
            </div>
          </div>

          {tracking.status === "cancelled" ? (
            <p className="mt-8 border-l-2 border-accent pl-4 text-sm text-ink">
              This order has been cancelled. Please contact FEAR if you need help.
            </p>
          ) : (
            <ol className="mt-8 grid gap-3 sm:grid-cols-4">
              {ORDER_STEPS.map((step, index) => {
                const complete = statusIndex >= index;
                return (
                  <li
                    key={step}
                    className={`border-t-2 pt-3 text-xs font-semibold uppercase tracking-[0.08em] ${
                      complete ? "border-ink text-ink" : "border-hairline text-muted"
                    }`}
                  >
                    {formatStatus(step)}
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-12">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink">
              Updates
            </h2>
            <ol className="mt-5 space-y-5 border-l border-hairline pl-5">
              {tracking.events.map((event) => (
                <li key={event.id} className="relative">
                  <span className="absolute -left-[1.6rem] top-1 h-2 w-2 rounded-full bg-ink" />
                  <p className="text-sm font-semibold text-ink">
                    {formatStatus(event.status)}
                  </p>
                  {event.public_message && (
                    <p className="mt-1 text-sm text-muted">
                      {event.public_message}
                    </p>
                  )}
                  <time className="mt-1 block text-xs text-muted">
                    {new Date(event.created_at).toLocaleString()}
                  </time>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
