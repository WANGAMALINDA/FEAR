import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { CONTACT_NUMBERS } from "../data/site";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "How do I place an order?",
    answer:
      <>
        <Link to="/#catalog" className="underline underline-offset-4">
          Browse the collection
        </Link>
        , choose a product and size, add it to your cart, sign in, and complete
        checkout with your contact and delivery details.
      </>,
  },
  {
    question: "Can I pay by card on the website?",
    answer:
      "Online card payment is not available yet. Submitting checkout saves your order; FEAR admin will follow up to confirm payment and delivery arrangements.",
  },
  {
    question: "How can I track my order?",
    answer:
      <>
        Use the tracking link shown after checkout, or sign in and open{" "}
        <Link to="/orders" className="underline underline-offset-4">
          your orders
        </Link>
        . Status changes appear on the tracking page.
      </>,
  },
  {
    question: "What sizes are available?",
    answer:
      "Available sizes are listed on each product page and may vary by item. Contact support before ordering if you need help choosing a size.",
  },
  {
    question: "Can I cancel an order or request a return?",
    answer:
      <>
        You can cancel an unpaid order from{" "}
        <Link to="/orders" className="underline underline-offset-4">
          your orders
        </Link>{" "}
        before it ships. For qualifying online purchases, you may request a
        return within seven days after delivery without giving a reason.
        Faulty, unsafe, or quality-related goods may qualify for a repair,
        replacement, or refund within six months. FEAR reviews return requests
        and confirms the next steps; see our{" "}
        <Link to="/terms" className="underline underline-offset-4">
          Terms of Service
        </Link>{" "}
        for details.
      </>,
  },
];

const supportNumber = CONTACT_NUMBERS[1].number.replace(/\D/g, "");

export default function FAQ() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        FEAR / Help
      </p>
      <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">
        Frequently asked questions
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
        Useful details about ordering, payment, sizing and tracking your FEAR
        pieces.
      </p>

      <div className="mt-10 divide-y divide-hairline border-y border-hairline">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-ink marker:hidden">
              {question}
              <span
                aria-hidden="true"
                className="text-xl text-muted transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
              {answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 border border-hairline bg-surface p-6 sm:p-8">
        <h2 className="font-display text-2xl text-ink">Still need help?</h2>
        <p className="mt-2 text-sm text-muted">
          Message FEAR support and we’ll help with your question.
        </p>
        <a
          href={`https://wa.me/${supportNumber}`}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
        >
          Contact support
          <span aria-hidden="true">→</span>
        </a>
        <Link
          to="/#catalog"
          className="ml-5 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ink underline underline-offset-4"
        >
          Shop the collection
        </Link>
      </div>
      <p className="mt-8 text-xs leading-relaxed text-muted">
        Read our <Link to="/privacy" className="underline underline-offset-4">Privacy Policy</Link>
        {" "}and <Link to="/terms" className="underline underline-offset-4">Terms of Service</Link>.
      </p>
    </section>
  );
}
