import React, { useState } from 'react';
import { BrowserRouter, Router, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { FeaturedCollections } from './components/home/FeaturedCollections';
import { BrandStory } from './components/home/BrandStory';
import { HeyGenInterface } from './components/HeyGenInterface';
import { ProductPage } from './components/home/ProductPage';
import { ContactUs } from './components/home/ContactUs';
import { ProductDetails } from './components/home/ProductDetails';
import { CartProvider } from './components/cart/CartContext';
import { CartPage } from './components/cart/CartPage';
import { ProductsByCollection } from './components/home/ProductsByCollection';
import { CartOverlay } from './components/cart/CartOverlay';
import Draggable from 'react-draggable';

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
              <Route path="/collections/:collectionId" element={<ProductsByCollection />} />
            </Routes>
          </main>
        </div>

        {/* "Meet With Your Skincare Companion" Button */}
        <button
          className="fixed bottom-5 right-5 bg-blue-500 text-white px-4 py-2 rounded-full shadow-lg hover:bg-blue-600 transition"
          onClick={() => setIsOverlayVisible(!isOverlayVisible)}
        >
          Meet With Your Skincare Companion
        </button>

        {/* HeyGenInterface Overlay */}
        {isOverlayVisible && (
          <Draggable>
            <div className="absolute top-5 right-5 bg-white shadow-md z-50 cursor-move p-2">
              <HeyGenInterface onClose={() => setIsOverlayVisible(false)} />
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
      <BrowserRouter>
        <App />
        </BrowserRouter>
    </CartProvider>
  );
}

export default AppWrapper;
