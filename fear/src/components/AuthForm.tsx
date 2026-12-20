import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthForm({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const { authError, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    setMessage("");

    if (mode === "sign-in") {
      const signInError = await signIn(email, password);
      if (signInError) {
        setError(signInError);
      } else {
        onSuccess?.();
      }
      setBusy(false);
      return;
    }

    const result = await signUp(fullName, phone, email, password);
    if (result.error) {
      setError(result.error);
    } else if (result.needsEmailConfirmation) {
      setMessage("Check your email to confirm your account, then sign in.");
      setMode("sign-in");
    } else {
      onSuccess?.();
    }
    setBusy(false);
  };

  const switchMode = () => {
    setMode((current) => (current === "sign-in" ? "sign-up" : "sign-in"));
    setError("");
    setMessage("");
  };

  return (
    <div>
      <h2 className="font-display text-3xl text-ink">
        {mode === "sign-in" ? "Welcome back" : "Create your FEAR account"}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {mode === "sign-in"
          ? "Sign in to continue to checkout and view your orders."
          : "Create an account to check out and keep your order history."}
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        {mode === "sign-up" && (
          <>
            <label className="flex flex-col gap-2 text-sm font-medium text-ink/80">
              Full name
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                maxLength={120}
                className="rounded-lg border border-hairline bg-canvas px-4 py-3 text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-ink/80">
              Phone number (optional)
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={40}
                className="rounded-lg border border-hairline bg-canvas px-4 py-3 text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10"
              />
            </label>
          </>
        )}

        <label className="flex flex-col gap-2 text-sm font-medium text-ink/80">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
            className="rounded-lg border border-hairline bg-canvas px-4 py-3 text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-ink/80">
          Password
          <input
            type="password"
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
            className="rounded-lg border border-hairline bg-canvas px-4 py-3 text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10"
          />
        </label>

        {(error || authError || message) && (
          <p
            role={error || authError ? "alert" : "status"}
            className={`rounded-lg border px-3 py-2.5 text-sm ${
              error || authError
                ? "border-accent-3 bg-accent-3/30 text-ink"
                : "border-hairline bg-canvas text-muted"
            }`}
          >
            {error || authError || message}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition duration-300 hover:-translate-y-0.5 hover:bg-accent-2 disabled:cursor-wait disabled:opacity-50"
        >
          {busy
            ? "Please wait..."
            : mode === "sign-in"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>

      <button
        type="button"
        onClick={switchMode}
        className="mt-5 rounded-sm text-sm text-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
      >
        {mode === "sign-in"
          ? "New here? Create an account"
          : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
