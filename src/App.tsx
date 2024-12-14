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

function App() {
  const location = useLocation();
  const isShopPage = location.pathname === '/shop';

  // State to track compact mode
  const [isCompact, setIsCompact] = useState(false);

  return (
    <CartProvider>
    <div className="min-h-screen bg-neutral-50 text-black flex relative">
      {/* Left Content Section */}
      <div
        className={`${
          isCompact ? 'w-4/5' : 'w-2/3'
        } p-5 transition-all duration-300 overflow-hidden`}
      >
        <Header />
        <main>
          
          <Routes>
          <Route path="/" element={<ProductPage />} />
          <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/collections" element={<FeaturedCollections />} />
            <Route path="/about" element={<BrandStory />} />
            <Route path="/shop" element={<ProductPage />} />
            <Route path="/contactus" element={<ContactUs />} />
            <Route path="/cart" element={<CartPage />} />

          </Routes>
        </main>
      </div>

      {/* Compact Mode Toggle & Right Section */}
      <div
        className={`${
          isCompact
            ? 'absolute top-5 right-5 w-1/3 h-auto'
            : 'w-1/3'
        } p-4 bg-white rounded-lg shadow-lg transition-all duration-300`}
      >
    <HeyGenInterface compactMode={isCompact} toggleCompactMode={() => setIsCompact(!isCompact)} />
<button
          className="mt-4 text-sm text-blue-500 hover:underline"
          onClick={() => setIsCompact(!isCompact)}
        >
          {isCompact ? 'Switch to Large View' : 'Switch to Compact View'}
        </button>
      </div>
    </div>
    </CartProvider>
  );
}

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWrapper;
