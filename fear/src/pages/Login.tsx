import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/orders", { replace: true });
  }, [navigate, user]);

  if (loading) {
    return (
      <p className="mx-auto max-w-xl px-5 py-20 text-sm text-muted" role="status">
        Loading your account...
      </p>
    );
  }

  return (
    <section className="mx-auto grid min-h-[60vh] max-w-6xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.85fr] lg:gap-20 lg:py-20">
      <div className="hidden lg:block">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          FEAR / Member access
        </p>
        <h1 className="mt-5 max-w-lg text-6xl font-semibold uppercase leading-[0.94] tracking-[-0.06em] text-ink">
          Quiet pieces.
          <br />
          Loud feeling.
        </h1>
        <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
          Keep your orders close and follow each delivery from one place.
        </p>
        <div aria-hidden="true" className="mt-8 h-px w-16 bg-accent-2" />
      </div>

      <div className="rounded-2xl border border-hairline bg-surface/60 p-6 shadow-sm sm:p-10">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          Your account
        </p>
        <AuthForm onSuccess={() => navigate("/orders", { replace: true })} />
        <Link
          to="/"
          className="mt-8 inline-block text-sm text-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
        >
          Back to shop
        </Link>
      </div>
    </section>
  );
}
