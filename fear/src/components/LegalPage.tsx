import type { ReactNode } from "react";
import { CONTACT_NUMBERS } from "../data/site";

interface LegalPageProps {
  title: string;
  summary: string;
  children: ReactNode;
}

export default function LegalPage({
  title,
  summary,
  children,
}: LegalPageProps) {
  return (
    <article className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        FEAR / Policies
      </p>
      <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 text-xs text-muted">Last updated 20 December 2026</p>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
        {summary}
      </p>

      <div className="mt-10 space-y-9 text-sm leading-relaxed text-muted">
        {children}
      </div>

      <section
        className="mt-12 border-t border-hairline pt-8"
        aria-labelledby="policy-contact-title"
      >
        <h2
          id="policy-contact-title"
          className="font-display text-2xl text-ink"
        >
          Contact FEAR
        </h2>
        <p className="mt-2 text-sm text-muted">
          For questions about this page or your order, contact us on WhatsApp:
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {CONTACT_NUMBERS.map(({ label, number }) => (
            <li key={number}>
              <a
                href={`https://wa.me/${number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-ink underline underline-offset-4"
              >
                {label}: {number}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
