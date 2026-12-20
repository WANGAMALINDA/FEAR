import { useState } from "react";

const STORAGE_KEY = "fear-essential-storage-notice-v1";

function wasAcknowledged() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "acknowledged";
  } catch {
    return false;
  }
}

export default function CookieNotice() {
  const [acknowledged, setAcknowledged] = useState(wasAcknowledged);
  const [storageError, setStorageError] = useState("");

  if (acknowledged) return null;

  const acknowledge = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "acknowledged");
      setAcknowledged(true);
      setStorageError("");
    } catch {
      setStorageError(
        "Your browser blocked storage, so this notice could not be saved.",
      );
    }
  };

  return (
    <aside
      aria-label="Cookie and storage notice"
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-3xl border border-hairline bg-canvas p-5 shadow-xl sm:flex sm:items-center sm:justify-between sm:gap-8"
    >
      <div>
        <p className="text-sm font-semibold text-ink">
          Essential cookies and storage
        </p>
        <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
          FEAR uses essential browser storage to keep you signed in and remember
          your cart. The store does not use advertising or analytics cookies.
        </p>
        {storageError && (
          <p role="alert" className="mt-2 text-xs text-accent">
            {storageError}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={acknowledge}
        className="mt-4 shrink-0 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-accent-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:mt-0"
      >
        Accept essential storage
      </button>
    </aside>
  );
}
