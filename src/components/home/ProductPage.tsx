// ProductPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import productsData from '../products.json';

interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  price: string;
  category: string;
  type: string;
  benefits: string[];
  // Add other relevant fields
}

export function ProductPage() {
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>(productsData);
  const [filters, setFilters] = useState<{ [key: string]: any }>({});

  // Access the filtered products passed via navigation state
  const state = location.state as { filteredProducts: Product[] } | undefined;
  const passedFilteredProducts = state?.filteredProducts || [];

  // Helper function to parse query parameters
  const parseFilters = () => {
    const params = new URLSearchParams(location.search);
    const newFilters: { [key: string]: any } = {};

    // Example: ?category=Skincare&type=Sensitive
    params.forEach((value, key) => {
      newFilters[key] = value;
    });

    return newFilters;
  };

  useEffect(() => {
    if (passedFilteredProducts.length > 0) {
      // Scenario 1: Recommendations passed via navigation state
      console.log('Received filtered products via state:', passedFilteredProducts);
      setFilteredProducts(passedFilteredProducts);
      // Optionally, set filters based on passed products if needed
      // For example, derive common filters from the recommended products
    } else {
      // Scenario 2: Apply filters based on URL query parameters
      const currentFilters = parseFilters();
      setFilters(currentFilters);

      let updatedProducts = [...productsData];

      // Apply filters
      Object.keys(currentFilters).forEach((key) => {
        const filterValue = currentFilters[key].toLowerCase();
        updatedProducts = updatedProducts.filter((product) =>
          product[key].toLowerCase().includes(filterValue)
        );
      });

      setFilteredProducts(updatedProducts);
    }
  }, [passedFilteredProducts, location.search]);

  // Calculate total price
  const totalPrice = cart.reduce(
    (total, item) => total + parseFloat(item.price.replace('$', '')) * item.quantity,
    0
  );

  return (
    <section className="py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
        >
          ← Back
        </button>
        <h1 className="text-4xl font-serif text-center mb-12 text-neutral-800">
          Our Essentials
        </h1>

        {/* Title Changes Based on Scenario */}
        {passedFilteredProducts.length > 0 ? (
          <h1 className="text-4xl font-serif text-center mb-12 text-neutral-800">
            Recommended Products
          </h1>
        ) : (
          <h1 className="text-4xl font-serif text-center mb-12 text-neutral-800">
            Our Skincare Essentials
          </h1>
        )}

        {/* Display Applied Filters Only if Not Displaying Recommendations */}
        {passedFilteredProducts.length === 0 && Object.keys(filters).length > 0 && (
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
            filteredProducts.map((product) => (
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
                      e.stopPropagation(); // Prevent triggering the parent click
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
  );
}

export default ProductPage;
