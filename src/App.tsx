import { BrowserRouter, Route, Routes } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { CartProvider } from "./components/cart/CartContext";
import { CartOverlay } from "./components/cart/CartOverlay";
import { CartPage } from "./components/cart/CartPage";
import { BrandStory } from "./components/home/BrandStory";
import { FeaturedCollections } from "./components/home/FeaturedCollections";
import ProductComparisonPage from "./components/home/ProductComparison";
import { ProductDetails } from "./components/home/ProductDetails";
import { ProductPage } from "./components/home/ProductPage";
import { ProductsByCollection } from "./components/home/ProductsByCollection";
import { Header } from "./components/layout/Header";
import { ProductClickProvider } from "./components/productClickedContext";
import RecommendationPanelPage from "./components/RecommendationPanelPage";
import ScrollToTop from "./components/ScrollToTop";
import VideoAgent from "./components/videoAgent";

interface AppProps {
  userId: string;
}

function App({ userId }: AppProps) {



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

        <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-4 xl:px-0">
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