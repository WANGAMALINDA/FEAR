import { CONTACT_NUMBERS, BRAND_NAME } from "../data/site";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 border-t border-hairline bg-[#ebe7e3]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="max-w-md text-4xl font-semibold uppercase leading-[0.95] tracking-[-0.06em] text-ink sm:text-6xl">Stay close to the feeling.</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
              Small-run printed streetwear. Find the piece that fits your feeling.
            </p>
            <Link
              to="/#catalog"
              className="mt-6 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-canvas transition-colors hover:bg-accent-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              Shop the collection
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="lg:justify-self-end lg:min-w-[320px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Order or ask a question</p>
            <ul className="mt-3 space-y-2">
              {CONTACT_NUMBERS.map((c) => (
                <li key={c.number}>
                  <a
                    href={`https://wa.me/${c.number.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-ink underline decoration-hairline underline-offset-4 transition-opacity hover:opacity-60"
                  >
                    {c.label}: {c.number}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-hairline pt-5 text-[10px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/faq" className="transition-colors hover:text-ink">FAQ</Link>
            <Link to="/orders" className="transition-colors hover:text-ink">Orders</Link>
            <Link to="/privacy" className="transition-colors hover:text-ink">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-ink">Terms</Link>
          </nav>
          <p>Made for the ones who feel too much.</p>
        </div>
      </div>
    </footer>
  );
}
