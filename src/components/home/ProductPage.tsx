import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import products from '../products.json';

export function ProductPage() {
  const { addToCart, cart } = useCart();
  const navigate = useNavigate(); // Use for navigation

  // Calculate total price
  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <section className="py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-serif text-center mb-12 text-neutral-800">
          Our Skincare Essentials
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white p-6 rounded-lg shadow-lg cursor-pointer"
              onClick={() => navigate(`/product/${product.id}`)} // Navigate to product details page
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-[350px] object-cover rounded-lg mb-6"
              />
              <h2 className="text-2xl font-medium text-neutral-800 mb-4">{product.name}</h2>
              <p className="text-neutral-600 mb-6">{product.description}</p>
              <ul className="list-disc list-inside mb-6 text-neutral-600">
                {product.benefits.map((benefit, index) => (
                  <li key={index}>{benefit}</li>
                ))}
              </ul>
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-neutral-800">
                  ${parseFloat(product.price.replace('$', '')).toFixed(2)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering the parent click
                    addToCart({ id: product.id, name: product.name, price: product.price, quantity: 1,image: product.image });
                  }}
                  className="bg-black text-white py-2 px-6 rounded-lg hover:bg-neutral-800 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary Section */}
        <div className="mt-16 bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-medium text-neutral-800 mb-4">Cart Summary</h2>
          <ul className="mb-4">
            {cart.map((item) => (
              <li key={item.id} className="flex justify-between mb-2">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>
                  ${((parseFloat(item.price) || 0) * (item.quantity || 0)).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}