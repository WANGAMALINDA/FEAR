import { useNavigate } from "react-router-dom";
import AuthForm from "./AuthForm";

export default function AuthModal() {
  const navigate = useNavigate();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-auth-title"
    >
      <div className="relative my-auto w-full max-w-md bg-canvas p-6 shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="absolute right-5 top-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          Return to shop
        </button>
        <div className="mb-5 pt-8">
          <p
            id="checkout-auth-title"
            className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted"
          >
            Account required for checkout
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  );
}
