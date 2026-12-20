import { CONTACT_NUMBERS, BRAND_NAME } from "../data/site";

export default function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 border-t border-hairline bg-[#ebe7e3]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="max-w-md text-4xl font-semibold uppercase leading-[0.95] tracking-[-0.06em] text-ink sm:text-6xl">Stay close to the feeling.</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">Small-run printed streetwear. Join the list for new drops and private releases.</p>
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

        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-hairline pt-5 text-[10px] uppercase tracking-[0.12em] text-muted sm:flex-row">
          <p>
          © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
          <p>Made for the ones who feel too much.</p>
        </div>
      </div>
    </footer>
  );
}
