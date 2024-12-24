import React from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import products from '../products.json';

type ProductReview = {
  reviewer: string;
  rating: number; // Rating out of 5
  comment: string;
};

type Product = {
  id: number;
  name: string;
  image: string;
  description: string;
  price: string;
  benefits: string[];
  ingredients: string[]; // Add ingredients to the Product type
  reviews: ProductReview[]; // Add reviews to the Product type
};

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const product = products.find((product) => product.id === Number(id)) as Product | undefined;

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
          <div>
            <h3 className="text-xl font-semibold text-neutral-800 mb-2">Key Ingredients</h3>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ingredient, index) => (
                <span
                  key={index}
                  className="bg-neutral-100 px-3 py-1 rounded-full text-sm text-neutral-600 shadow"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </div>
          <p className="text-xl font-bold text-neutral-800">Price: {product.price}</p>
          <button
            onClick={() =>
              addToCart({ id: product.id, name: product.name, price: product.price, quantity: 1, image: product.image })
            }
            className="bg-black text-white py-2 px-6 rounded-lg hover:bg-neutral-800 transition"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-neutral-800">Customer Reviews</h2>
        {product.reviews.length > 0 ? (
          <div className="space-y-4 mt-4">
            {product.reviews.map((review, index) => (
              <div
                key={index}
                className="p-4 border border-neutral-300 rounded-lg bg-neutral-100"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-neutral-800">
                    {review.reviewer}
                  </h3>
                  <p className="text-yellow-500">
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </p>
                </div>
                <p className="text-neutral-600 mt-2">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-neutral-600 mt-4">No reviews yet. Be the first to review this product!</p>
        )}
      </div>
    </div>
  );
};