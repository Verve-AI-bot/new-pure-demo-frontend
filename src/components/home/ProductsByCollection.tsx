import React from 'react';
import { useParams } from 'react-router-dom';
import products from '../products.json';

export const ProductsByCollection: React.FC = () => {
  const { collectionId } = useParams<{ collectionId: string }>();

  const filteredProducts = products.filter((product) =>
    product.collection === collectionId
  );

  return (
    <div className="container mx-auto px-4 py-16">
      <h2 className="text-3xl font-serif text-center mb-8 text-neutral-800">
        {collectionId.replace('-', ' ')}
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white p-4 rounded-lg shadow-md">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-[200px] object-cover rounded-lg mb-4"
            />
            <h3 className="text-lg font-medium text-neutral-800">{product.name}</h3>
            <p className="text-neutral-600 text-sm mb-2">{product.description}</p>
            <p className="text-neutral-800 font-semibold">{product.price}</p>
            <a
              href={`/product/${product.id}`}
              className="text-blue-500 hover:text-blue-700 transition-colors text-sm underline"
            >
              View Details
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
