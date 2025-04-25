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
import ProductComparisonPage from "./components/home/ProductComparison";
import { v4 as uuidv4 } from "uuid";
import ScrollToTop from "./components/ScrollToTop";
import GPTResponder from "./components/GPTResponder";
import VoiceAgentConnector from "./components/AudioAgent";
import VideoAgent from "./components/videoAgent";

import RecommendationPanelPage from "./components/RecommendationPanelPage";
interface AppProps {
  userId: string;
}

function App({ userId }: AppProps) {
  const [isAvatarSessionActive, setIsAvatarSessionActive] = useState(false);
  const [selectedInterface, setSelectedInterface] = useState<'heygen' | 'text' | 'audio'>('heygen');
  const [showSelectionDialog, setShowSelectionDialog] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleInterfaceSelect = (interfaceType: 'heygen' | 'text' | 'audio') => {
    setSelectedInterface(interfaceType);
    setShowSelectionDialog(false);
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
              <Route path="/contactus" element={<VideoAgent />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/collections/:collectionId" element={<ProductsByCollection />} />
              <Route path="/compare/:type" element={<ProductComparisonPage />} />
              <Route path="/recommendations" element={<RecommendationPanelPage />} />

            </Routes>
          </main>
        </div>

        {showSelectionDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-[32px] shadow-xl max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold mb-2 text-center">
                This is a conversational shopping experience
              </h2>
              <p className="text-gray-500 text-center mb-8">
                Choose your preferred way to interact
              </p>
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleInterfaceSelect('audio')}
                  className="w-full py-3 px-6 bg-gradient-to-r from-yellow-200 to-green-200 text-black font-medium rounded-full hover:opacity-90 transition-opacity"
                >
                  Voice
                </button>
                <button
                  onClick={() => handleInterfaceSelect('text')}
                  className="w-full py-3 px-6 bg-gray-100 text-black font-medium rounded-full hover:bg-gray-200 transition-colors"
                >
                  Text
                </button>
                <button
                  onClick={() => handleInterfaceSelect('heygen')}
                  className="w-full py-3 px-6 bg-gradient-to-r from-blue-200 to-purple-200 text-black font-medium rounded-full hover:opacity-90 transition-opacity"
                >
                  Video
                </button>
              </div>
            </div>
          </div>
        )}

        {!showSelectionDialog && (
          <>
            {selectedInterface === 'heygen' && <HeyGenInterface userId={userId} onClose={() => setShowSelectionDialog(true)} />}
            {selectedInterface === 'text' && <GPTResponder />}
            {selectedInterface === 'audio' && <VoiceAgentConnector />}
          </>
        )}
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