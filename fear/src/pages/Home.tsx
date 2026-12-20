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
    <section className="border-y border-hairline bg-[#ebe7e3]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center lg:grid-cols-2">
          <div className="order-2 px-5 py-16 sm:px-8 lg:order-1 lg:px-16 lg:py-24">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Built for every season</p>
            <h2 className="max-w-lg text-4xl font-semibold uppercase leading-[0.94] tracking-[-0.06em] text-ink sm:text-6xl">Quiet pieces.<br />Loud feeling.</h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">Layer the collection your way. Heavyweight cotton, considered cuts, and graphics that stay with you.</p>
            <a href="#catalog" className="mt-8 inline-block border border-ink px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-canvas">Shop outerwear</a>
          </div>
          <div className="order-1 min-h-[360px] overflow-hidden lg:order-2 lg:min-h-[520px]">
            <img src={featureImage} alt="FEAR outerwear collection" className="h-full w-full object-cover object-center mix-blend-multiply transition-transform duration-700 hover:scale-[1.03]" />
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
