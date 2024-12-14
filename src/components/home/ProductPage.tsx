import React from 'react';
import { useCart } from '../cart/CartContext';

const products = [
  {
    id: 1,
    name: 'Hydration Serum',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description:
      'Replenish your skin’s moisture levels with our lightweight hydration serum. Perfect for daily use to achieve a dewy, healthy glow.',
    price: 45.00,
    benefits: ['Intense hydration', 'Non-greasy formula', 'Suitable for all skin types'],
  },
  {
    id: 2,
    name: 'Glow Boost',
    image: 'https://plus.unsplash.com/premium_photo-1674739375749-7efe56fc8bbb?q=80&w=3086&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description:
      'Unlock your skin’s natural radiance with our Glow Boost serum. Enriched with vitamins to brighten and even your complexion.',
    price: 50.00,
    benefits: ['Brightens skin', 'Evens skin tone', 'Rich in antioxidants'],
  },
  {
    id: 3,
    name: 'Rejuvenating Eye Cream',
    image:
      'https://plus.unsplash.com/premium_photo-1674949802338-f94005eb5b0a?q=80&w=3087&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description:
      'Say goodbye to tired eyes with our rejuvenating eye cream. Reduces puffiness and minimizes dark circles.',
    price: 35.00,
    benefits: ['Reduces puffiness', 'Minimizes dark circles', 'Hydrating formula'],
  },
  {
    id: 4,
    name: 'Soothing Face Mask',
    image:
      'https://plus.unsplash.com/premium_photo-1679750867341-99e26cb8898e?q=80&w=3087&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description:
      'Relax and rejuvenate with our soothing face mask. Enriched with natural ingredients for a calming effect.',
    price: 25.00,
    benefits: ['Calms skin', 'Detoxifies pores', 'Leaves skin refreshed'],
  },
  {
    id: 5,
    name: 'Daily Moisturizer',
    image:
      'https://images.unsplash.com/photo-1609097164673-7cfafb51b926?q=80&w=2736&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description:
      'Keep your skin soft and smooth with our lightweight daily moisturizer. Perfect for all-day hydration.',
    price: 30.00,
    benefits: ['Lightweight', 'Non-greasy', 'All-day hydration'],
  },
  {
    id: 6,
    name: 'Exfoliating Scrub',
    image:
      'https://plus.unsplash.com/premium_photo-1677850271769-ebd08929cea6?q=80&w=3114&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description:
      'Reveal smoother skin with our gentle exfoliating scrub. Removes dead skin cells and unclogs pores.',
    price: 20.00,
    benefits: ['Gentle exfoliation', 'Unclogs pores', 'Brightens complexion'],
  },
];

export function ProductPage() {
  const { addToCart, cart } = useCart();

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
            <div key={product.id} className="bg-white p-6 rounded-lg shadow-lg">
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
                <span className="text-xl font-bold text-neutral-800">${product.price.toFixed(2)}</span>
                <button
                  onClick={() => addToCart({ id: product.id, name: product.name, price: product.price, quantity: 1, image: product.image})}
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
                <span>{item.name} x {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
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
