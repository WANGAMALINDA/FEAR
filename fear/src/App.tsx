import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import CookieNotice from "./components/CookieNotice";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import NotFound from "./pages/NotFound";
import FAQ from "./pages/FAQ";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import RouteMeta from "./components/RouteMeta";
import Breadcrumbs from "./components/Breadcrumbs";
import { CartProvider } from "./context/CartContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CatalogProvider, useCatalog } from "./context/CatalogContext";

function SessionTimeoutNotice() {
  const { sessionExpired, dismissSessionExpired } = useAuth();

  if (!sessionExpired) return null;

  return (
    <aside
      role="alert"
      className="fixed bottom-28 left-4 right-4 z-[70] flex items-start justify-between gap-4 border border-hairline bg-canvas p-4 shadow-xl sm:left-auto sm:max-w-sm"
    >
      <p className="text-sm text-ink">
        You were signed out after five minutes of inactivity.
      </p>
      <button
        type="button"
        onClick={dismissSessionExpired}
        aria-label="Dismiss session timeout message"
        className="text-sm font-semibold text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        ×
      </button>
    </aside>
  );
}

function CatalogNotice() {
  const { error } = useCatalog();
  if (!error) return null;

  return (
    <p role="status" className="bg-accent-3 px-5 py-2 text-center text-xs text-ink">
      {error}
    </p>
  );
}

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);

  return (
    <CatalogProvider>
      <AuthProvider>
        <CartProvider>
          <div className="flex min-h-screen flex-col bg-ground text-ink">
            <CatalogNotice />
            <RouteMeta />
            <Header
              onOpenCart={() => setCartOpen(true)}
              onShowCatalogues={() => setShowAllProducts(false)}
              onShowAllProducts={() => setShowAllProducts(true)}
            />
            <main className="flex-1">
              <Breadcrumbs />
              <Routes>
                <Route
                  path="/"
                  element={
                    <Home
                      showAllProducts={showAllProducts}
                      onShowCatalogues={() => setShowAllProducts(false)}
                    />
                  }
                />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/login" element={<Login />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/track/order/:orderId" element={<OrderTracking />} />
                <Route path="/track/:token" element={<OrderTracking />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
            <CookieNotice />
            <SessionTimeoutNotice />
          </div>
        </CartProvider>
      </AuthProvider>
    </CatalogProvider>
  );
}
