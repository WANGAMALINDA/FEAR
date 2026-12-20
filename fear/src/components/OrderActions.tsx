import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseClient } from "../lib/supabase";

interface OrderItem {
  id: string;
  product_name: string;
  colorway: string;
  size: string;
  quantity: number;
}

interface ReturnRequest {
  id: string;
  order_item_id: string;
  quantity: number;
  reason: string;
  requested_resolution: string;
  status: string;
  created_at: string;
}

interface OrderActionsProps {
  orderId: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  deliveredAt: string | null;
  items: OrderItem[];
  returnRequests: ReturnRequest[];
  onChanged: () => void;
}

const REASONS = [
  { value: "changed_mind", label: "Changed my mind (no reason required)" },
  { value: "size_fit", label: "Size or fit" },
  { value: "incorrect_item", label: "Incorrect item received" },
  { value: "defective", label: "Faulty, damaged or unsafe" },
  { value: "not_as_described", label: "Does not match its description" },
  { value: "other", label: "Other" },
] as const;

const QUALITY_REASONS = new Set([
  "incorrect_item",
  "defective",
  "not_as_described",
]);

const PRE_DISPATCH_STATUSES = new Set([
  "pending",
  "contacted",
  "confirmed",
  "processing",
  "packed",
]);

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  const day = result.getUTCDate();
  const monthStart = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + months, 1),
  );
  const lastDay = new Date(
    Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0),
  ).getUTCDate();
  monthStart.setUTCDate(Math.min(day, lastDay));
  monthStart.setUTCHours(
    result.getUTCHours(),
    result.getUTCMinutes(),
    result.getUTCSeconds(),
    result.getUTCMilliseconds(),
  );
  return monthStart;
}

export default function OrderActions({
  orderId,
  orderNumber,
  status,
  paymentStatus,
  deliveredAt,
  items,
  returnRequests,
  onChanged,
}: OrderActionsProps) {
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [hiding, setHiding] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [returning, setReturning] = useState(false);
  const [returnError, setReturnError] = useState("");
  const [returnSuccess, setReturnSuccess] = useState("");
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");
  const [resolution, setResolution] = useState("refund");
  const [details, setDetails] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const updateTime = () => setNow(Date.now());
    const initialTimer = window.setTimeout(updateTime, 0);
    const interval = window.setInterval(updateTime, 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);

  const deliveryDate = deliveredAt ? new Date(deliveredAt) : null;
  const withinSevenDays = deliveryDate
    ? now !== null &&
      now <= deliveryDate.getTime() + 7 * 24 * 60 * 60 * 1000
    : false;
  const withinSixMonths = deliveryDate
    ? now !== null && now <= addMonths(deliveryDate, 6).getTime()
    : false;

  const availableItems = useMemo(
    () =>
      items
        .map((item) => {
          const alreadyRequested = returnRequests
            .filter(
              (request) =>
                request.order_item_id === item.id &&
                request.status !== "rejected",
            )
            .reduce((total, request) => total + request.quantity, 0);
          return {
            ...item,
            remaining: Math.max(item.quantity - alreadyRequested, 0),
          };
        })
        .filter((item) => item.remaining > 0),
    [items, returnRequests],
  );

  const selectedItem =
    availableItems.find((item) => item.id === itemId) ?? availableItems[0];
  const availableReasons = REASONS.filter(
    (option) => withinSevenDays || QUALITY_REASONS.has(option.value),
  );
  const canCancel =
    paymentStatus === "unpaid" && PRE_DISPATCH_STATUSES.has(status);
  const canHideFromHistory = ["delivered", "fulfilled", "cancelled"].includes(
    status,
  );
  const delivered = status === "delivered" || status === "fulfilled";
  const canRequestReturn =
    delivered && deliveredAt !== null && (withinSevenDays || withinSixMonths);
  const qualityReason = QUALITY_REASONS.has(reason);

  const cancelOrder = async () => {
    if (
      !window.confirm(
        `Cancel unpaid order #${orderNumber}? This cannot be undone.`,
      )
    ) {
      return;
    }

    setCancelling(true);
    setCancelError("");
    try {
      const { error } = await getSupabaseClient().rpc(
        "customer_cancel_unpaid_order",
        { p_order_id: orderId },
      );
      if (error) throw error;
      onChanged();
    } catch (error) {
      setCancelError(
        getErrorMessage(error, "The order could not be cancelled."),
      );
    } finally {
      setCancelling(false);
    }
  };

  const hideFromHistory = async () => {
    if (
      !window.confirm(
        `Remove order #${orderNumber} from your history? FEAR will retain the order record.`,
      )
    ) {
      return;
    }

    setHiding(true);
    setHistoryError("");
    try {
      const { error } = await getSupabaseClient().rpc(
        "customer_hide_order_from_history",
        { p_order_id: orderId },
      );
      if (error) throw error;
      onChanged();
    } catch (error) {
      setHistoryError(
        getErrorMessage(error, "The order could not be removed from history."),
      );
    } finally {
      setHiding(false);
    }
  };

  const submitReturn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedItem || !reason) return;

    setReturning(true);
    setReturnError("");
    setReturnSuccess("");
    try {
      const { error } = await getSupabaseClient().rpc(
        "customer_request_order_return",
        {
          p_order_id: orderId,
          p_order_item_id: selectedItem.id,
          p_quantity: Number(quantity),
          p_reason: reason,
          p_requested_resolution: resolution,
          p_details: details,
        },
      );
      if (error) throw error;
      setReturnSuccess("Return request sent to FEAR for review.");
      setDetails("");
      setReason("");
      setResolution("refund");
      onChanged();
    } catch (error) {
      setReturnError(
        getErrorMessage(error, "The return request could not be submitted."),
      );
    } finally {
      setReturning(false);
    }
  };

  return (
    <div className="space-y-4 border-t border-hairline pt-5">
      {canCancel && (
        <div>
          <button
            type="button"
            disabled={cancelling}
            onClick={() => void cancelOrder()}
            className="rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelling ? "Cancelling…" : "Cancel unpaid order"}
          </button>
          {cancelError && (
            <p role="alert" className="mt-2 text-sm text-accent">
              {cancelError}
            </p>
          )}
        </div>
      )}

      {canHideFromHistory && (
        <div>
          <button
            type="button"
            disabled={hiding}
            onClick={() => void hideFromHistory()}
            className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {hiding ? "Removing…" : "Remove from my history"}
          </button>
          {historyError && (
            <p role="alert" className="mt-2 text-sm text-accent">
              {historyError}
            </p>
          )}
          <p className="mt-1 text-xs text-muted">
            This hides the order from your list; FEAR keeps the order record.
          </p>
        </div>
      )}

      {delivered && (
        <section aria-labelledby={`return-title-${orderId}`}>
          <h3
            id={`return-title-${orderId}`}
            className="text-sm font-semibold text-ink"
          >
            Return an item
          </h3>

          {returnRequests.length > 0 && (
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {returnRequests.map((request) => {
                const item = items.find(
                  (orderItem) => orderItem.id === request.order_item_id,
                );
                return (
                  <li key={request.id}>
                    {item?.product_name ?? "Item"} × {request.quantity} —{" "}
                    {request.status.replace(/_/g, " ")}
                  </li>
                );
              })}
            </ul>
          )}

          {!deliveredAt ? (
            <p className="mt-2 text-sm text-muted">
              The delivery date is unavailable. Contact FEAR support to request
              a return.
            </p>
          ) : now === null ? (
            <p className="mt-2 text-sm text-muted">
              Checking the return window…
            </p>
          ) : canRequestReturn && availableItems.length > 0 ? (
            <form onSubmit={submitReturn} className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm text-ink">
                Item
                <select
                  required
                  value={selectedItem?.id ?? ""}
                  onChange={(event) => {
                    setItemId(event.target.value);
                    setQuantity("1");
                  }}
                  className="min-h-11 border border-hairline bg-canvas px-3"
                >
                  {availableItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.product_name} ({item.colorway}), {item.size} —
                      {" "}up to {item.remaining}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm text-ink">
                Quantity
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedItem?.remaining ?? 1}
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="min-h-11 border border-hairline bg-canvas px-3"
                />
              </label>

              <label className="grid gap-2 text-sm text-ink sm:col-span-2">
                Reason
                <select
                  required
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    setResolution("refund");
                  }}
                  className="min-h-11 border border-hairline bg-canvas px-3"
                >
                  <option value="" disabled>
                    Select a reason
                  </option>
                  {availableReasons.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {qualityReason && (
                <label className="grid gap-2 text-sm text-ink sm:col-span-2">
                  Requested resolution
                  <select
                    value={resolution}
                    onChange={(event) => setResolution(event.target.value)}
                    className="min-h-11 border border-hairline bg-canvas px-3"
                  >
                    <option value="refund">Refund</option>
                    <option value="repair">Repair</option>
                    <option value="replacement">Replacement</option>
                  </select>
                </label>
              )}

              <label className="grid gap-2 text-sm text-ink sm:col-span-2">
                Details{reason === "other" ? " (required)" : " (optional)"}
                <textarea
                  required={reason === "other"}
                  maxLength={1000}
                  rows={3}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  className="border border-hairline bg-canvas px-3 py-2"
                />
              </label>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={returning || !selectedItem}
                  className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {returning ? "Sending request…" : "Request return"}
                </button>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {withinSevenDays
                    ? "Online orders may be cancelled within seven days after delivery without giving a reason. Return shipping may be at your cost."
                    : "Quality-related requests may be submitted within six months of delivery. FEAR will review the request and contact you."}{" "}
                  This form sends a request for review; it does not arrange
                  collection or issue a refund automatically.
                </p>
              </div>

              {returnError && (
                <p
                  role="alert"
                  className="text-sm text-accent sm:col-span-2"
                >
                  {returnError}
                </p>
              )}
              {returnSuccess && (
                <p
                  role="status"
                  className="text-sm text-ink sm:col-span-2"
                >
                  {returnSuccess}
                </p>
              )}
            </form>
          ) : availableItems.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              All items in this order already have return requests.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">
              The online return and six-month quality-claim windows appear to
              have passed. Contact FEAR support if you need help.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
