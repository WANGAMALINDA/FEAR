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
          Delivery arrangements, cancellations, exchanges, and refunds are
          handled through FEAR admin. Fixed delivery timelines and a general
          returns process are not currently published on the store. Contact
          FEAR admin before ordering to confirm the arrangements for your
          order. Nothing in these terms limits rights provided by applicable
          South African consumer law.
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
