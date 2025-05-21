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
import GPTResponder from "./components/GPTResponder"; // Ensure this import is correct
import VoiceAgentConnector from "./components/AudioAgent";
import { v4 as uuidv4 } from "uuid";
import VideoAgent from "./components/videoAgent";
import { ProductClickProvider } from "./components/productClickedContext";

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

      {/* Main layout container - Removed flex relative here if it was causing issues */}
      <div className="min-h-screen pt-5 bg-neutral-50 text-black flex flex-col"> {/* Added flex-col here */}

        {/* Container for Header and Main Content (Routes) */}
        {/* MODIFIED: Removed the large pt- value. Added pb-24 to make space at the bottom. */}
        {/* <div className="w-full pt-5 flex-grow"> */}
        {/* Added flex-grow, changed pt, added pb */}
        <Header />

        <main>
          <Routes>
            <Route path="/" element={<BrandStory />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/collections" element={<FeaturedCollections />} />
            <Route path="/about" element={<BrandStory />} />
            <Route path="/shop" element={<ProductPage />} />
            <Route path="/contactus" element={<VideoAgent />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/collections/:collectionId" element={<ProductsByCollection />} />
            <Route path="/compare/:type" element={<ProductComparisonPage />} />
            <Route path="/recommendations" element={<RecommendationPanelPage />} />
          </Routes>
        </main>
        {/* </div> */}

        {/* HeyGen/Voice Agent Container (Fixed at top right) */}
        {/* This container is outside the main flex-grow content area */}
        {selectedInterface !== 'text' && (
          <div className="fixed top-4 right-4 flex flex-col items-center z-50 gap-2">
            {/* Desktop: HeyGen Draggable */}
            {!isMobile && (
              <>
                <div className="fixed bottom-6 right-6 z-50">
                  <Draggable>
                    <div className="w-28 h-fit gap-y-2  rounded-md shadow-lg flex flex-col items-center overflow-hidden">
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
                          <button
                            className="absolute top-1.5 right-1.5 bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-md hover:bg-orange-700 transition"
                            onClick={handleSwitchToText}
                          >
                            x
                          </button>
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-md overflow-hidden">
                          <VideoAgent onClose={handleCloseAvatar} />
                        </div>
                      )}
                      <button
                        onClick={handleSwitchToText}
                        className="w-full max-w-xs bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-semibold px-2 py-2 rounded-full shadow-md hover:opacity-90 transition"
                      >
                        Switch to Text
                      </button>
                    </div>
                  </Draggable>
                </div>
              </>
            )}

            {/* Mobile: VoiceAgent and Switch button */}
            {isMobile && (
              <>
                <VoiceAgentConnector />
                <button
                  onClick={handleSwitchToText}
                  className="fixed top-14 right-1 w-auto max-w-xs bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md hover:opacity-90 transition z-50"
                >
                  Switch to Text
                </button>
              </>
            )}
          </div>
        )}

        {/* When Text Mode is Selected */}
        {/* MODIFIED: Removed the redundant wrapper div. GPTResponder is now a direct child. */}
        {/* {selectedInterface === 'text' && (
          <div className="fixed bottom-5 left-0 right-0 z-50 w-full max-w-5xl mx-auto flex flex-col">
            <GPTResponder />
          </div>
        )} */}

      </div>
    </div>
  );
}

function AppWrapper() {
  const userId = sessionStorage.getItem("userID") || uuidv4();
  sessionStorage.setItem("userID", userId);

  return (
    <CartProvider>
      <ProductClickProvider>
        <BrowserRouter>
          <ScrollToTop />
          <App userId={userId} />
        </BrowserRouter>
      </ProductClickProvider>
    </CartProvider>
  );
}

export default AppWrapper;