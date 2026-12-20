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
    <section className="mx-auto max-w-xl px-5 py-16 sm:px-8 lg:py-24">
      <AuthForm onSuccess={() => navigate("/orders", { replace: true })} />
      <Link
        to="/"
        className="mt-8 inline-block text-sm text-muted underline underline-offset-4"
      >
        Back to shop
      </Link>
    </section>
  );
}
