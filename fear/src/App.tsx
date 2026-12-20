import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import { CartProvider } from "./context/CartContext";

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);

  return (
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
            <Route path="/track/:token" element={<OrderTracking />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </div>
    </CartProvider>
  );
}
