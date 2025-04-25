// RecommendationPanelPage.tsx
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
    const route = `/product/${productId}`;
    navigate(route);
  }

  return (
<div className="min-h-screen bg-white px-4 pt-24 pb-6 max-w-md mx-auto">
<div className="flex justify-between items-center mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 hover:text-black"
        >
          ← Back
        </button>
        <h2 className="text-sm font-semibold text-gray-800">Recommendations</h2>
        <span className="w-10" />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-800 mb-3"></div>
          <p className="text-sm text-gray-600">Reorganizing your shelf...</p>
        </div>
      ) : (
        <>

          <div className="grid grid-cols-2 gap-4">
            {currentRecommendations.map((product: Product) => (
              <div
                key={product.id}
                className="border border-gray-200 rounded-xl p-3 bg-white shadow-sm hover:shadow-md transition-all"
                onClick={() => handleOnClick(product.id)}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-24 object-cover rounded-md mb-3"
                />
                <div className="text-sm font-medium text-gray-900 truncate">
                  {product.name}
                </div>
                <div className="text-sm text-gray-700 font-semibold mt-1">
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
