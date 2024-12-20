import React, { useState, useEffect } from 'react';
import { useCart } from './CartContext';

export const CartOverlay: React.FC = () => {
  const { cart } = useCart(); // Correctly use 'cart' from the CartContext
  const [isOverlayVisible, setOverlayVisible] = useState(false);

  useEffect(() => {
    if (cart.length > 0) {
      setOverlayVisible(true);
      // Automatically hide the overlay after 3 seconds
      const timer = setTimeout(() => setOverlayVisible(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [cart]);

  return (
    <div
      className={`fixed top-0 left-0 h-full w-80 bg-white shadow-lg transform ${
        isOverlayVisible ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out z-50`}
    >
      <div className="p-4">
        <h2 className="text-xl font-bold text-gray-800">Your Cart</h2>
        {cart.length > 0 ? (
          <ul className="mt-4 space-y-4">
            {cart.map((item, index) => (
              <li key={index} className="flex justify-between items-center border-b pb-2">
                <div>
                  <p className="text-lg font-semibold text-gray-700">{item.name}</p>
                  <p className="text-sm text-gray-500">Price: {item.price}</p>
                  <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                </div>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-gray-500">Your cart is empty.</p>
        )}
      </div>
    </div>
  );
};
