import LegalPage from "../components/LegalPage";

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      summary="This notice explains how FEAR handles personal information when you browse the store, create an account, place an order, or use order tracking. It is written for the store’s current features and South African privacy context."
    >
      <section aria-labelledby="privacy-controller">
        <h2 id="privacy-controller" className="font-display text-2xl text-ink">
          Who is responsible
        </h2>
        <p className="mt-3">
          FEAR is responsible for personal information submitted through this
          store. Contact FEAR using the WhatsApp details below for privacy
          questions or requests.
        </p>
      </section>

      <section aria-labelledby="privacy-data">
        <h2 id="privacy-data" className="font-display text-2xl text-ink">
          Information we collect
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Account information, including your email address, name, and
            optional phone number. Password credentials are handled by
            Supabase Auth and are not added to order records.
          </li>
          <li>
            Order information, including contact details, delivery address,
            optional notes, products, sizes, quantities, prices, and status
            history.
          </li>
          <li>
            A secure tracking token is included in guest tracking links; the
            database stores its hash rather than the raw token.
          </li>
        </ul>
        <p className="mt-3">
          The store does not collect card details or process card payments
          online.
        </p>
      </section>

      <section aria-labelledby="privacy-purpose">
        <h2 id="privacy-purpose" className="font-display text-2xl text-ink">
          How information is used
        </h2>
        <p className="mt-3">
          We use information to create and maintain accounts, save and manage
          orders, arrange fulfillment through FEAR admin, provide tracking
          updates, respond to questions, and protect the store from misuse.
        </p>
      </section>

      <section aria-labelledby="privacy-storage">
        <h2 id="privacy-storage" className="font-display text-2xl text-ink">
          Storage and service providers
        </h2>
        <p className="mt-3">
          Supabase provides the store’s authentication, database, and order
          tracking services. The browser uses essential local storage for your
          sign-in session, cart, and inactivity timeout. These are functional
          storage uses; the store does not use advertising or analytics
          cookies. The site also loads font files from Google Fonts. Those
          providers may process technical connection information under their
          own privacy terms.
        </p>
      </section>

      <section aria-labelledby="privacy-sharing">
        <h2 id="privacy-sharing" className="font-display text-2xl text-ink">
          Sharing and retention
        </h2>
        <p className="mt-3">
          Order information is available to FEAR administrators who manage
          orders and to the service providers needed to operate the store. If
          fulfillment is arranged through an outside provider, FEAR may share
          the details needed to complete that arrangement.
        </p>
        <p className="mt-3">
          Information is kept for account, order, support, and record-keeping
          needs. FEAR has not published a fixed retention period. You can
          contact us to request access, correction, or deletion; some order
          records may need to be retained where the law requires it.
        </p>
        <p className="mt-3">
          Removing a completed or cancelled order from your account history
          only hides it from your view. FEAR retains the underlying order
          record for fulfillment, support, and record-keeping needs.
        </p>
      </section>

      <section aria-labelledby="privacy-rights">
        <h2 id="privacy-rights" className="font-display text-2xl text-ink">
          Your choices and rights
        </h2>
        <p className="mt-3">
          You may ask FEAR to access or correct your personal information, or
          request deletion or object to processing, subject to applicable
          South African law and record-keeping requirements. You may also
          complain to the Information Regulator of South Africa.
        </p>
      </section>

      <section aria-labelledby="privacy-changes">
        <h2 id="privacy-changes" className="font-display text-2xl text-ink">
          Changes to this notice
        </h2>
        <p className="mt-3">
          This notice may be updated when the store’s data practices change.
          The date at the top shows when it was last reviewed.
        </p>
      </section>
    </LegalPage>
  );
}
