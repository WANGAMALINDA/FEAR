import ProductGrid from "../components/ProductGrid";
import featureImage from "../assets/images/crew-hoodie-black.png";

export default function Home({
  showAllProducts,
  onShowCatalogues,
}: {
  showAllProducts: boolean;
  onShowCatalogues: () => void;
}) {
  return (
    <>
      <section className="overflow-hidden border-y border-hairline bg-[#ebe7e3]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center lg:grid-cols-2">
          <div className="order-2 px-5 py-10 sm:px-8 sm:py-14 lg:order-1 lg:px-16 lg:py-24">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted sm:mb-5">
              Built for every season
            </p>
            <h1 className="max-w-lg text-4xl font-semibold uppercase leading-[0.94] tracking-[-0.06em] text-ink sm:text-6xl">
              Quiet pieces.
              <br />
              Loud feeling.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted sm:mt-6">
              Layer the collection your way. Heavyweight cotton, considered
              cuts, and graphics that stay with you.
            </p>
            <a
              href="#catalog"
              className="mt-7 inline-flex items-center gap-3 border border-ink px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:mt-8"
            >
              Shop the collection
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="order-1 h-[280px] overflow-hidden sm:h-[380px] lg:order-2 lg:h-[520px]">
            <img
              src={featureImage}
              alt="Black FEAR zip hoodie, front view"
              className="h-full w-full object-contain object-center mix-blend-multiply transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>
      <ProductGrid
        key={showAllProducts ? "all-products" : "catalogues"}
        showAllProducts={showAllProducts}
        onShowCatalogues={onShowCatalogues}
      />
    </>
  );
}
