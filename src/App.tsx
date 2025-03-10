import React, { useEffect, useState, useRef } from "react";
import Draggable from "react-draggable";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "./components/layout/Header";
import { FeaturedCollections } from "./components/home/FeaturedCollections";
import { BrandStory } from "./components/home/BrandStory";
import { HeyGenInterface } from "./components/HeyGenInterface";
import { ProductPage } from "./components/home/ProductPage";
import { ContactUs } from "./components/home/ContactUs";
import { ProductDetails } from "./components/home/ProductDetails";
import { CartProvider } from "./components/cart/CartContext";
import { CartPage } from "./components/cart/CartPage";
import { ProductsByCollection } from "./components/home/ProductsByCollection";
import { CartOverlay } from "./components/cart/CartOverlay";
import { v4 as uuidv4 } from "uuid";

function App({ userId }) {
  const [isAvatarSessionActive, setIsAvatarSessionActive] = useState(false);
  const videoRef = useRef(null);

  // Function to start HeyGen avatar, hide video, and remove button
  const handleStart = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.style.display = "none"; // Hide video
    }
    setIsAvatarSessionActive(true);
  };

  // Function to close HeyGen avatar and restore video
  const handleClose = () => {
    setIsAvatarSessionActive(false);

    // Restore the video
    if (videoRef.current) {
      videoRef.current.style.display = "block"; // Show video
      videoRef.current.play().catch((err) => console.error("Error playing video:", err));
    }
  };

  return (
    <div>
      <CartOverlay />

      <div className="min-h-screen bg-neutral-50 text-black flex relative">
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

        {/* Draggable Video & AI Assistant Container */}
        <Draggable>
          <div className="fixed bottom-20 right-5 w-40 h-56 bg-transparent flex flex-col items-center z-50">
            <div className="w-full h-56 flex justify-center items-center relative">
              {/* Static Video (Visible before AI session starts) */}
              {!isAvatarSessionActive && (
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    src="/june.mp4" // Place in public folder
                    className="w-full h-full rounded-md shadow-lg object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label="Static Avatar Video"
                  />
                  {/* Tiny Start Button on top of video */}
                  <button
                    className="absolute bottom-2 right-2 bg-orange-600 text-white text-xs px-2 py-1 rounded-full shadow-md hover:bg-orange-700 transition"
                    onClick={handleStart}
                  >
                    ▶
                  </button>
                </div>
              )}

              {/* AI Companion (Visible after button click) */}
              {isAvatarSessionActive && (
                <div className="w-full h-full flex justify-center items-center">
                  <HeyGenInterface onClose={handleClose} userId={userId} />
                </div>
              )}
            </div>
          </div>
        </Draggable>
      </div>
    </div>
  );
}

function AppWrapper() {
  const userId = sessionStorage.getItem("userID") || uuidv4();
  sessionStorage.setItem("userID", userId);

  return (
    <CartProvider>
      <BrowserRouter>
        <App userId={userId} />
      </BrowserRouter>
    </CartProvider>
  );
}

export default AppWrapper;