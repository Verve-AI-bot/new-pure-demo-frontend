import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import products from '../products.json';

export const ProductsByCollection: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>();
  const navigate = useNavigate();

  // Filter products by collection ID
  const filteredProducts = products.filter(
    (product) => product.collection === collectionId
  );

  // Navigate to the product details page
  const handleProductClick = (productId: number) => {
    navigate(`/product/${productId}`);
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <h2 className="text-3xl font-serif text-center mb-8 text-neutral-800">
        {collectionId?.replace('-', ' ')}
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white p-4 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition"
            onClick={() => handleProductClick(product.id)} // Navigate on click
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-[200px] object-cover rounded-lg mb-4"
            />
            <h3 className="text-lg font-medium text-neutral-800">{product.name}</h3>
            <p className="text-neutral-600 text-sm mb-2">{product.description}</p>
            <p className="text-neutral-800 font-semibold">{product.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
