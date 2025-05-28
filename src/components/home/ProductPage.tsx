// ProductPage.tsx (URL-based filtering)
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import productsData from '../products.json';
import GPTResponder from '../GPTResponder';

interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  price: string;
  category: string;
  type: string;
  benefits: string[];
}

export function ProductPage() {
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<{ [key: string]: any }>({});
  const [recommendations, setRecommendations] = useState<Product[]>([]);

  const parseFilters = () => {
    const params = new URLSearchParams(location.search);
    const newFilters: { [key: string]: any } = {};
    params.forEach((value, key) => {
      newFilters[key] = value;
    });
    return newFilters;
  };

  useEffect(() => {
    const currentFilters = parseFilters();
    setFilters(currentFilters);

    let updatedProducts = [...productsData];

    Object.keys(currentFilters).forEach((key) => {
      const filterValue = currentFilters[key].toLowerCase();
      updatedProducts = updatedProducts.filter((product) =>
        String(product[key]).toLowerCase().includes(filterValue)
      );
    });

    setFilteredProducts(updatedProducts);
  }, [location.search]);

  const totalPrice = cart.reduce(
    (total, item) => total + parseFloat(item.price.replace('$', '')) * item.quantity,
    0
  );

  return (
    <div className="h-screen flex flex-col">

      {/* Scrollable product content */}
      <section className="flex-1 py-16">
        <div className="container mx-auto px-4">

          {recommendations.length > 0 ? <button
            onClick={() => setRecommendations([])}
            className="mb-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
          >
            ← Back
          </button> :
            <button
              onClick={() => navigate(-1)}
              className="mb-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              ← Back
            </button>}
          <h1 className="text-4xl font-serif text-center mb-10 text-neutral-800">
            Our Essentials
          </h1>
          <div className=" mb-12">
            <GPTResponder setRecommendations={setRecommendations} />

          </div>

          {Object.keys(filters).length > 0 && (
            <div className="mb-6">
              <h2 className="text-2xl font-semibold mb-2">Applied Filters:</h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(filters).map(([key, value]) => (
                  <span
                    key={key}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {key}: {value}
                  </span>
                ))}
                <button
                  onClick={() => navigate('/products')}
                  className="ml-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm hover:bg-red-600 transition"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
            {filteredProducts.length === 0 ? (
              <p className="text-center text-gray-600">No products match your criteria.</p>
            ) : (
              // filteredProducts.map((product) => (
              (recommendations.length > 0 ? recommendations : filteredProducts).map((product) => (

                <div
                  key={product.id}
                  className="bg-white p-6 rounded-lg shadow-lg cursor-pointer"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-[350px] object-cover rounded-lg mb-6"
                  />
                  <h2 className="text-2xl font-medium text-neutral-800 mb-4">
                    {product.name}
                  </h2>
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
                        e.stopPropagation();
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          quantity: 1,
                          image: product.image,
                        });
                      }}
                      className="bg-black text-white py-2 px-6 rounded-lg hover:bg-neutral-800 transition"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-16 bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-medium text-neutral-800 mb-4">Cart Summary</h2>
            <ul className="mb-4">
              {cart.map((item) => (
                <li key={item.id} className="flex justify-between mb-2">
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <span>
                    $
                    {(
                      (parseFloat(item.price.replace('$', '')) || 0) *
                      (item.quantity || 0)
                    ).toFixed(2)}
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
    </div>
  );
}

export default ProductPage;