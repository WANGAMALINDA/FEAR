import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-5xl flex-col items-start justify-center px-5 py-20 sm:px-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        FEAR / Page not found
      </p>
      <p
        aria-hidden="true"
        className="mt-5 font-display text-8xl leading-none text-ink sm:text-9xl"
      >
        404
      </p>
      <h1 className="mt-5 max-w-xl text-3xl font-semibold uppercase leading-tight tracking-[-0.04em] text-ink sm:text-4xl">
        This page is out of the collection.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The link may be incorrect, or the page may have moved. Head back to the
        shop to explore the latest collection.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-accent-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        Back to shop
        <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
