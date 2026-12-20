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
import { CartProvider } from "./context/CartContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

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

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);

  return (
    <AuthProvider>
      <CartProvider>
        <div className="flex min-h-screen flex-col bg-ground text-ink">
          <Header
            onOpenCart={() => setCartOpen(true)}
            onShowCatalogues={() => setShowAllProducts(false)}
            onShowAllProducts={() => setShowAllProducts(true)}
          />
          <main className="flex-1">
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
  );
}
