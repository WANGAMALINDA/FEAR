import heroImage from "../assets/backs/FEAR Black v2 Back.png";
import detailImage from "../assets/images/maze-head-tee-grey.png";
import essentialsImage from "../assets/images/angel-script-tee-grey.png";
import outerwearImage from "../assets/backs/FEAR_Black_v3_Hoodie-Back.png";

export default function Hero() {
  return (
    <section className="border-b border-hairline">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 sm:py-24 lg:px-16 lg:py-28">
          <p className="mb-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">FEAR / 2026 collection</p>
          <h1 className="max-w-xl text-[17vw] font-bold uppercase leading-[0.88] tracking-[-0.08em] text-ink sm:text-8xl lg:text-[7.5rem]">
            Make<br />
            room<br />
            for fear.
          </h1>
          <p className="mt-8 max-w-xs text-sm leading-relaxed text-muted sm:text-base">
            Small-run garments for the feeling you cannot name. Designed in South Africa.
          </p>
          <a href="#catalog" className="mt-8 w-fit border border-ink bg-ink px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-canvas transition-colors hover:bg-transparent hover:text-ink">
            Explore collection
          </a>
        </div>
        <div className="relative min-h-[440px] overflow-hidden bg-[#d9d3cd] lg:min-h-[650px]">
          <img src={heroImage} alt="Back view of a black FEAR graphic tee" className="h-full w-full object-cover object-center mix-blend-multiply transition-transform duration-700 hover:scale-[1.03]" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-ink sm:bottom-8 sm:left-10 sm:right-10">
            <span>New arrivals</span>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 px-5 py-4 sm:grid-cols-4 sm:px-8 lg:px-12">
        {[heroImage, detailImage, essentialsImage, outerwearImage].map((image, index) => (
          <a key={image} href="#catalog" className="group relative aspect-[1.35] overflow-hidden rounded-xl bg-surface">
            <img src={image} alt={`${["Graphic tees", "Labyrinth tees", "Requiem tees", "Bench hoodies"][index]} from FEAR`} className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute bottom-3 left-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">{["Hoodies", "Tees", "Essentials", "Outerwear"][index]}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
