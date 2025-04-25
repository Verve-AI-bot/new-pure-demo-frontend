// RecommendationPanel.tsx
import React from "react";

interface Product {
  id: number;
  name: string;
  image: string;
  price: number;
}

const RecommendationPanel = ({
  message,
  recommendations,
  onClose,
}: {
  message: string;
  recommendations: Product[];
  onClose: () => void;
}) => {
  if (!message && recommendations.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-30 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md relative p-6">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black text-xl"
        >
          ×
        </button>

        {message && (
          <p className="text-base italic text-gray-800 mb-4">
            “<span className="font-medium">{message}</span>”
          </p>
        )}

        {recommendations.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {recommendations.map((product) => (
              <div
                key={product.id}
                className="border border-gray-200 rounded-xl p-3 bg-white shadow-sm hover:shadow-md transition-all"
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
                <button className="mt-2 w-full bg-black text-white text-sm py-1.5 rounded-md hover:bg-gray-800 transition">
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationPanel;