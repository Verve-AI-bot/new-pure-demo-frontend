import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { HeroBanner } from './components/home/HeroBanner';
import { FeaturedCollections } from './components/home/FeaturedCollections';
import { BrandStory } from './components/home/BrandStory';
import { HeyGenInterface } from './components/HeyGenInterface';
import { ProductPage } from './components/home/ProductPage';
import { ContactUs } from './components/home/ContactUs';
import { ProductDetails } from './components/home/ProductDetails';
import { CartProvider } from './components/cart/CartContext';
import { CartPage } from './components/cart/CartPage';
import { ProductsBycollection } from "@/components/home/ProductsBycollection";
import { CartOverlay } from './components/cart/CartOverlay';
import Draggable from 'react-draggable'
import { Wand } from 'lucide-react';
import GlobalDialog from './components/layout/GlobalDialog';
import { DialogProvider } from './components/layout/DialogContext';


function App() {
  const location = useLocation();

  // State to track overlay visibility
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);

  return (
    <div>
      {/* Cart Overlay */}
      <CartOverlay />


      <div className="min-h-screen bg-neutral-50 text-black flex relative">
        {/* Left Content Section */}
        <div className="w-full p-5">
          <Header />

          <main>
            <Routes>
              <Route path="/" element={<BrandStory />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/collections" element={<FeaturedCollections />} />
              <Route path="/about" element={<BrandStory />} />
              <Route path="/shop" element={<ProductPage />} />
              <Route path="/contactus" element={<ContactUs />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/collections/:collectionId" element={<ProductsBycollection />} />
            </Routes>
          </main>
        </div>

        {/* Toggle Overlay Button */}
        <button
          className="fixed bottom-5 right-5 bg-blue-300 text-black p-4 rounded-full shadow-lg hover:bg-blue-400 transition"
          onClick={() => setIsOverlayVisible(!isOverlayVisible)}
        >
          <Wand className="h-6 w-6" />
        </button>

        {/* HeyGenInterface Overlay */}
        {isOverlayVisible && (
          <Draggable>
            <div className="fixed top-5 right-5 bg-white p-4 rounded-lg shadow-lg z-50 w-96 h-auto">
              <HeyGenInterface />
            </div>
          </Draggable>
        )}

      </div>
    </div>
  );
}

function AppWrapper() {
  return (
    <CartProvider>

          <Router>
            <App />
          </Router>

    </CartProvider>
  );
}

export default AppWrapper;