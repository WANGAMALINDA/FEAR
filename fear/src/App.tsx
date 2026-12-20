import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";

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
            </Routes>
          </main>
          <Footer />
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
