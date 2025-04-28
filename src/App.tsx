import React, { useEffect, useRef, useState } from "react";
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
import RecommendationPanelPage from "./components/RecommendationPanelPage";
import ScrollToTop from "./components/ScrollToTop";
import GPTResponder from "./components/GPTResponder";
import VoiceAgentConnector from "./components/AudioAgent";
import { v4 as uuidv4 } from "uuid";

interface AppProps {
  userId: string;
}

function App({ userId }: AppProps) {
  const [selectedInterface, setSelectedInterface] = useState<'heygen' | 'text' | 'audio'>('heygen');
  const [isAvatarSessionActive, setIsAvatarSessionActive] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const checkMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
    setIsMobile(checkMobile());
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleStartAvatar = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.style.display = "none";
    }
    setIsAvatarSessionActive(true);
  };

  const handleCloseAvatar = () => {
    setIsAvatarSessionActive(false);
    if (videoRef.current) {
      videoRef.current.style.display = "block";
      videoRef.current.play().catch((err) => console.error("Error playing video:", err));
    }
  };

  const handleSwitchToText = () => {
    setSelectedInterface('text');
    setIsAvatarSessionActive(false);
    if (videoRef.current) {
      videoRef.current.style.display = "block";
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
              <Route path="/recommendations" element={<RecommendationPanelPage />} />
            </Routes>
          </main>
        </div>

        {selectedInterface !== 'text' && (
  <div className="fixed bottom-4 right-4 flex flex-col items-center z-50 gap-2">
    {/* Desktop: HeyGen Draggable */}
    {!isMobile && (
      <>
      <Draggable>
        <div className="w-28 h-44 bg-white rounded-md shadow-lg flex flex-col items-center overflow-hidden">
          {!isAvatarSessionActive ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                src="/june.mp4"
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
                aria-label="Static Assistant Video"
              />
              <button
                className="absolute bottom-1.5 right-1.5 bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-md hover:bg-orange-700 transition"
                onClick={handleStartAvatar}
              >
                ▶
              </button>
            </div>
          ) : (
            <div className="w-full h-full bg-white rounded-md overflow-hidden">
              <HeyGenInterface userId={userId} onClose={handleCloseAvatar} />
            </div>
          )}
        </div>
      </Draggable>
        <button
      onClick={handleSwitchToText}
      className="w-full max-w-xs bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md hover:opacity-90 transition"
    >
      Switch to Text
    </button>
    </>
        )}

    {/* Mobile: VoiceAgent */}
    {isMobile && (
  <>
    <div className="w-full max-w-xs">
      <VoiceAgentConnector />
    </div>
    <button
      onClick={handleSwitchToText}
      className="fixed top-14 right-1 w-auto max-w-xs bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md hover:opacity-90 transition z-50"
    >
      Switch to Text
    </button>
  </>
)}


    {/* Always: Switch to Text button */}
    
  </div>
)}


        {/* When Text Mode is Selected */}
        {selectedInterface === 'text' && <GPTResponder />}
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
