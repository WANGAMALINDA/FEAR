import LegalPage from "../components/LegalPage";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of service"
      summary="These terms cover use of the FEAR online store and its current ordering and tracking features. South African law applies, subject to consumer rights that cannot be excluded."
    >
      <section aria-labelledby="terms-use">
        <h2 id="terms-use" className="font-display text-2xl text-ink">
          Using the store
        </h2>
        <p className="mt-3">
          Provide accurate account and order details, keep your sign-in
          credentials private, and use tracking links only for the order they
          were issued for. FEAR may restrict access where the store is misused
          or its security is at risk.
        </p>
      </section>

      <section aria-labelledby="terms-products">
        <h2 id="terms-products" className="font-display text-2xl text-ink">
          Products and prices
        </h2>
        <p className="mt-3">
          Product descriptions, available sizes, and prices are shown on the
          relevant product and checkout pages. Prices are displayed in South
          African rand (R). Images are illustrative; slight differences in
          color or appearance may occur between screens and garments.
        </p>
      </section>

      <section aria-labelledby="terms-orders">
        <h2 id="terms-orders" className="font-display text-2xl text-ink">
          Orders and payment
        </h2>
        <p className="mt-3">
          Submitting checkout saves an order request; it does not collect
          online card payment. FEAR admin handles order confirmation and
          contacts customers to agree payment and fulfillment arrangements.
          Check those details with FEAR admin before making a payment.
        </p>
      </section>

      <section aria-labelledby="terms-delivery">
        <h2 id="terms-delivery" className="font-display text-2xl text-ink">
          Delivery, cancellations, and returns
        </h2>
        <p className="mt-3">
          Delivery arrangements and payment are confirmed by FEAR admin. You
          can cancel an unpaid order from your account while it has not yet
          shipped. Once an order has shipped, contact FEAR support for help.
        </p>
        <p className="mt-3">
          For qualifying online purchases, section 44 of the{" "}
          <a
            href="https://www.gov.za/ss/documents/electronic-communications-and-transactions-act"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            Electronic Communications and Transactions Act
          </a>{" "}
          allows cancellation within seven days after receiving the goods
          without giving a reason. The consumer may be responsible for the
          direct cost of returning the goods. If payment was made, the refund
          is due within 30 days of cancellation.
        </p>
        <p className="mt-3">
          If goods are unsafe, defective, or do not meet the quality standards
          in section 55 of the{" "}
          <a
            href="https://www.gov.za/nr/documents/consumer-protection-act"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            Consumer Protection Act
          </a>
          , section 56 provides a six-month remedy period after delivery. You
          may choose a repair, replacement, or refund, and the return is at the
          supplier’s risk and expense.
        </p>
        <p className="mt-3">
          Sign in and open Your Orders to submit a return request for delivered
          items. Requests are reviewed by FEAR; submitting a request does not
          itself arrange collection or issue a refund. Nothing in this process
          limits consumer rights under South African law.
        </p>
      </section>

      <section aria-labelledby="terms-tracking">
        <h2 id="terms-tracking" className="font-display text-2xl text-ink">
          Accounts and tracking
        </h2>
        <p className="mt-3">
          Account holders can view their order history. Guest tracking links
          contain private tokens; keep them secure and do not share them with
          anyone who should not see the order’s tracking information. Signed-in
          sessions are automatically ended after five minutes of inactivity
          on the current browser.
        </p>
      </section>

      <section aria-labelledby="terms-content">
        <h2 id="terms-content" className="font-display text-2xl text-ink">
          Store content
        </h2>
        <p className="mt-3">
          FEAR names, designs, product images, and other store content may be
          protected by intellectual property rights. Do not copy or use them
          commercially without permission from the relevant rights holder.
        </p>
      </section>

      <section aria-labelledby="terms-law">
        <h2 id="terms-law" className="font-display text-2xl text-ink">
          Applicable law and updates
        </h2>
        <p className="mt-3">
          These terms are governed by the laws of South Africa. FEAR may update
          them as the store or its policies change; the date above identifies
          the latest review.
        </p>
      </section>
    </LegalPage>
  );
}
