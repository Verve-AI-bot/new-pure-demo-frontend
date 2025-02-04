import React, { useEffect, useState } from "react";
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
import Draggable from "react-draggable";
import { v4 as uuidv4 } from "uuid";
import { doc, setDoc, increment, getDoc } from "firebase/firestore";
import { db } from "./api/firebaseConfig";

function App({ userId }) {
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [hasButtonBeenClicked, setHasButtonBeenClicked] = useState(false);

  // Initialize Firestore document on app load
  useEffect(() => {
    const initializeUserDoc = async () => {
      try {
        const userDocRef = doc(db, "userInteractions", userId);
        const docSnap = await getDoc(userDocRef);

        if (!docSnap.exists()) {
          console.log("Initializing user document with 0 clicks...");
          await setDoc(userDocRef, {
            skincareButtonClicked: 0,
            lastClickedAt: null, // No clicks yet
          });
          console.log("User document initialized.");
        }
      } catch (error) {
        console.error("Error initializing Firestore document:", error);
      }
    };

    initializeUserDoc();
  }, [userId]);

  const handleButtonClick = async () => {
    try {
      setIsOverlayVisible(!isOverlayVisible);
      setHasButtonBeenClicked(true);

      // Increment click count on button click
      const userDocRef = doc(db, "userInteractions", userId);
      await setDoc(
        userDocRef,
        {
          skincareButtonClicked: increment(1),
          lastClickedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      console.log("Button click recorded in Firestore.");
    } catch (error) {
      console.error("Error updating Firestore on button click:", error);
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
              <Route
                path="/collections/:collectionId"
                element={<ProductsByCollection />}
              />
            </Routes>
          </main>
        </div>

        {/* Button */}
        <button
  className="
    fixed 
    bottom-5 
    right-5 
    font-semibold 
    px-4 
    py-3 
    rounded-full 
    shadow-lg 
    text-white
    bg-gradient-to-r 
    from-pink-500 
    to-indigo-500 
    hover:from-pink-400 
    hover:to-indigo-400 
    animate-pulse 
    transform 
    transition-all 
    hover:scale-105
  "
  onClick={handleButtonClick}
>
  My Skincare AI Companion
</button>


        {/* HeyGenInterface Overlay */}
        {isOverlayVisible && (
          <Draggable>
            <div className="fixed top-40 right-5">
              <HeyGenInterface onClose={() => setIsOverlayVisible(false)} userId= {userId} />
            </div>
          </Draggable>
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
        <App userId={userId} />
      </BrowserRouter>
    </CartProvider>
  );
}

export default AppWrapper;
