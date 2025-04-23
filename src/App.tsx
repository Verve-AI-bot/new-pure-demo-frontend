import React, { useEffect, useState, useRef ,} from "react";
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
import ProductComparisonPage from "./components/home/ProductComparison";
import { v4 as uuidv4 } from "uuid";
import ScrollToTop from "./components/ScrollToTop";
import GPTResponder from "./components/GPTResponder";
import VoiceAgentConnector from "./components/AudioAgent";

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
              <Route path="/compare/:type" element={<ProductComparisonPage />} />
            </Routes>
          </main>
        </div>
        <GPTResponder/>
        <VoiceAgentConnector/>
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
      <ScrollToTop />
        <App userId={userId} />
      </BrowserRouter>
    </CartProvider>
  );
}

export default AppWrapper;