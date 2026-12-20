import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

interface HeaderProps {
  onOpenCart: () => void;
  onShowCatalogues: () => void;
  onShowAllProducts: () => void;
}

export default function Header({
  onOpenCart,
  onShowCatalogues,
  onShowAllProducts,
}: HeaderProps) {
  const { count } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollToFooter = () => {
    setMenuOpen(false);
    document.getElementById("contact")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  const navItemClass =
    "relative py-2 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:text-accent-2 hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4";

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          aria-label="FEAR."
          className="inline-flex items-baseline text-xl font-bold tracking-[-0.04em] text-ink transition-opacity hover:opacity-60"
          onClick={() => setMenuOpen(false)}
        >
          <span>FEAR</span><span className="text-red-500">.</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink sm:flex"
        >
          <Link
            to="/#catalog"
            onClick={onShowCatalogues}
            className={navItemClass}
          >
            Shop
          </Link>
          <Link
            to="/#catalog"
            onClick={onShowAllProducts}
            className={navItemClass}
          >
            Collections
          </Link>
          <Link to={user ? "/orders" : "/login"} className={navItemClass}>
            {user ? "Orders" : "Sign in"}
          </Link>
          <button
            type="button"
            onClick={scrollToFooter}
            className={navItemClass}
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
            aria-label="Open cart"
          >
            Cart
            {count > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-canvas">
                {count}
              </span>
            )}
          </button>

          <button
            type="button"
            className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5 rounded-full transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span
                className={`block h-px w-6 bg-ink transition-transform ${
                menuOpen ? "translate-y-[5px] rotate-45" : ""
              }`}
            />
            <span
                className={`block h-px w-6 bg-ink transition-transform ${
                menuOpen ? "-translate-y-[5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 border-t border-hairline bg-canvas px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink sm:hidden"
        >
          <Link
            to="/#catalog"
            onClick={() => {
              onShowCatalogues();
              setMenuOpen(false);
            }}
            className="rounded-lg px-3 py-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            Shop
          </Link>
          <Link
            to="/#catalog"
            onClick={() => {
              onShowAllProducts();
              setMenuOpen(false);
            }}
            className="rounded-lg px-3 py-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            Collections
          </Link>
          <Link
            to={user ? "/orders" : "/login"}
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-3 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            {user ? "Orders" : "Sign in"}
          </Link>
          <button
            type="button"
            onClick={scrollToFooter}
            className="rounded-lg px-3 py-3 text-left transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            Contact
          </button>
        </nav>
      )}
    </header>
  );
}
