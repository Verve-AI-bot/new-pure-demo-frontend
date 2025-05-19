import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useProductClick } from "./productClickedContext";

interface Product {
  id: number;
  name: string;
  image: string;
  price: number;
}

const RecommendationPanelPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { message, recommendations, key: routeKey } = location.state || {};
  const [loading, setLoading] = useState(true);
  const [currentMessage, setCurrentMessage] = useState(message || "");
  const [currentRecommendations, setCurrentRecommendations] = useState<Product[]>(recommendations || []);
  const { setProductNotClicked } = useProductClick();
  const [sessionId, setSessionId] = useState<string | null>(null);

useEffect(() => {
  if (message) setCurrentMessage(message);
  if (recommendations) setCurrentRecommendations(recommendations);
  setLoading(true);
  const timeout = setTimeout(() => setLoading(false), 2000);
  return () => clearTimeout(timeout);
}, [routeKey]);


  // Fetch session ID from localStorage on mount
  useEffect(() => {
    const storedSessionId = localStorage.getItem("chatSessionId");
    if (storedSessionId) {
      setSessionId(storedSessionId);
    }
  }, []);

  // Fetch recommendation message from API based on sessionId
  useEffect(() => {
    if (!sessionId) return;

    const fetchRecommendationMessage = async () => {
      try {
        const response = await fetch(`https://textagentbaseline-kekj.onrender.com/recommendation/${sessionId}`);
        const data = await response.json();
        if (data.one_liner) {
          setCurrentMessage(data.one_liner);
        }
      } catch (error) {
        console.error("Error fetching recommendation:", error);
      }
    };

    fetchRecommendationMessage();
  }, [sessionId]);

  // Simulate loading effect with timeout
  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 2000);

    return () => clearTimeout(timeout); // Cleanup on component unmount
  }, []);

  // Handle product click and prevent redirect if not clicked
  const handleOnClick = (productId: number) => {
    setProductNotClicked(false); // prevent redirect
    navigate(`/product/${productId}`);
  };

  // If redirected to this page without proper state, show fallback UI
  if (!message || !recommendations) {
    return <div>No recommendations available</div>;
  }

  return (
    <div className="min-h-screen bg-white px-6 sm:px-12 pt-24 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <button
          onClick={() => navigate(-1)}
          className="text-sm sm:text-base text-gray-500 hover:text-black transition"
        >
          ← Back
        </button>
        <h2 className="text-lg sm:text-2xl font-bold text-gray-800">
          Recommendations
        </h2>
        <span className="w-10" />
      </div>

      {/* Loading Spinner */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-96">
          <div className="w-20 h-20 rounded-full border border-gray-300" />
          <p className="mt-6 italic text-gray-600 text-base sm:text-lg">
            Letting it all soak in...
          </p>
        </div>
      ) : (
        <>
          <div className="text-center mb-8 px-4">
            <p className="text-xl md:text-2xl italic text-gray-800 font-serif max-w-2xl mx-auto">
              {currentMessage}
            </p>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {currentRecommendations.map((product) => (
              <div
                key={product.id}
                onClick={() => handleOnClick(product.id)}
                className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm hover:shadow-lg transition-transform transform hover:-translate-y-1 cursor-pointer"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-36 sm:h-40 object-cover rounded-md mb-3"
                />
                <div className="text-sm sm:text-base font-medium text-gray-900 truncate">
                  {product.name}
                </div>
                <div className="text-xs sm:text-sm text-gray-700 font-semibold mt-1">
                  {product.price}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default RecommendationPanelPage;
