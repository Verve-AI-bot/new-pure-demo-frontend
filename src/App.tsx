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
import { ProductsByCollection } from './components/home/ProductsBycollection';
import { CartOverlay } from './components/cart/CartOverlay';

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
              <Route path="/" element={<HeroBanner />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/collections" element={<FeaturedCollections />} />
              <Route path="/about" element={<BrandStory />} />
              <Route path="/shop" element={<ProductPage />} />
              <Route path="/contactus" element={<ContactUs />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/collections/:collectionId" element={<ProductsByCollection />} />
            </Routes>
          </main>
        </div>

        {/* Toggle Overlay Button */}
        <button
          className="fixed bottom-5 right-5 bg-blue-600 text-white py-2 px-4 rounded-full shadow-lg hover:bg-blue-800 transition"
          onClick={() => setIsOverlayVisible(!isOverlayVisible)}
        >
          {isOverlayVisible ? 'Close HeyGen' : 'Open HeyGen'}
        </button>

        {/* HeyGenInterface Overlay */}
        {isOverlayVisible && (
          <div className="fixed top-5 right-5 bg-white p-4 rounded-lg shadow-lg z-50 w-96 h-auto">
            <HeyGenInterface />
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-900 transition"
              onClick={() => setIsOverlayVisible(false)}
            >
              ✖
            </button>
          </div>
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
