const MESSAGE = "NEW DROP — SMALL RUNS, NO RESTOCKS — ORDER ON WHATSAPP — ";

export default function Marquee() {
  const repeated = MESSAGE.repeat(4);

  return (
    <div className="overflow-hidden border-b border-ink bg-accent-3 py-2">
      <div className="marquee-track flex w-max whitespace-nowrap">
        <span className="font-display text-sm tracking-tight text-ink">
          {repeated}
        </span>
        <span className="font-display text-sm tracking-tight text-ink" aria-hidden="true">
          {repeated}
        </span>
      </div>
    </div>
  );
}
