import React from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../cart/CartContext';// Define the type for a product
import products from '.././products.json';
type Product = {
  id: number;
  name: string;
  image: string;
  description: string;
  price: string;
  benefits: string[];
};

export const ProductDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { addToCart } = useCart();
    const product = products.find((product) => product.id === Number(id));
  
    if (!product) {
      return <p className="text-center text-red-500">Product not found.</p>;
    }
  
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-12">
          <img
            src={product.image}
            alt={product.name}
            className="w-full md:w-1/2 h-auto rounded-lg shadow-lg"
          />
          <div className="flex flex-col space-y-4">
            <h1 className="text-4xl font-bold text-neutral-800">{product.name}</h1>
            <p className="text-neutral-600">{product.description}</p>
            <ul className="list-disc list-inside text-neutral-600">
              {product.benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>
            <p className="text-xl font-bold text-neutral-800">Price: {product.price}</p>
            <button
              onClick={() =>
                addToCart({ id: product.id, name: product.name, price: product.price, quantity: 1 })
              }
              className="bg-black text-white py-2 px-6 rounded-lg hover:bg-neutral-800 transition"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  };
