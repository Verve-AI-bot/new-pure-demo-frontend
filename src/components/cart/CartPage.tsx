import React, { useEffect } from 'react';
import { useCart } from './CartContext';

export const CartPage: React.FC = () => {
  const { cart, removeFromCart } = useCart();

  // Calculate total price
  const totalPrice = cart.reduce((total, item) => {
    const sanitizedPrice = parseFloat(String(item.price).replace(/[^0-9.]/g, '')) || 0; // Remove non-numeric characters and parse as a float
    const quantity = item.quantity || 0; // Default quantity to 0 if undefined
    return total + sanitizedPrice * quantity;
  }, 0);
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold text-neutral-800 mb-6">Shopping Cart</h1>
      {cart.length === 0 ? (
        <p className="text-neutral-600 text-center">Your cart is empty. Start shopping now!</p>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <ul className="space-y-4 mb-6">
            {cart.map((item) => (
              <li
                key={item.id}
                className="flex justify-between items-center border-b pb-4 last:border-none"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={item.image}
                    alt={item.image}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <h2 className="text-xl font-bold text-neutral-800">{item.name}</h2>
                    <p className="text-neutral-600">Price: {item.price}</p>
                    <p className="text-neutral-600">Quantity: {item.quantity}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-center font-bold text-lg">
            <span>Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className="text-center mt-6">
            <button
              className="bg-green-500 text-white py-2 px-6 rounded-lg hover:bg-green-600 transition"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};