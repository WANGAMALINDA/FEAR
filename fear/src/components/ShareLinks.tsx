interface ShareLinksProps {
  title: string;
}

export default function ShareLinks({ title }: ShareLinksProps) {
  const pageUrl = window.location.href;
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(title);
  const links = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${pageUrl}`)}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
  ];

  return (
    <nav aria-label="Share this page" className="mt-6 flex flex-wrap gap-4">
      {links.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink"
        >
          Share on {label}
        </a>
      ))}
    </nav>
  );
}
