import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface Product {
  id: number;
  name: string;
  image: string;
  price: number;
}

const RecommendationPanelPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { message, recommendations } = location.state || {};
  const [loading, setLoading] = useState(true);
  const [currentMessage, setCurrentMessage] = useState(message);
  const [currentRecommendations, setCurrentRecommendations] = useState(recommendations);

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      setCurrentMessage(message);
      setCurrentRecommendations(recommendations);
      setLoading(false);
    }, 2000);
    return () => clearTimeout(timeout);
  }, [message, recommendations]);

  if (!message || !recommendations) {
    navigate("/");
    return null;
  }

  function handleOnClick(productId: number) {
    navigate(`/product/${productId}`);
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

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-800 mb-4"></div>
          <p className="text-sm sm:text-base text-gray-600">Reorganizing your shelf...</p>
        </div>
      ) : (
        <>
          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {currentRecommendations.map((product: Product) => (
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
                  ${product.price}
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
