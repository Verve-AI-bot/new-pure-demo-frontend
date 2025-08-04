// ProductPage.tsx (URL-based filtering)
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import productsData from '../products.json';
import GPTResponder from '../GPTResponder';
import ProductCard, { Product } from './ProductCardComp';
import TopSection from './TopSection';
import ProductCardSkeleton from './ProductCardSkeleton';



export function ProductPage() {
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<{ [key: string]: any }>({});
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState<boolean>(false);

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
    <div className="h-full w-full flex flex-col relative">

      {/* Scrollable product content */}
      <section className="flex-1 py-16 md:py-20">
        <div className=" md:container mx-auto">
          <TopSection onBack={() => recommendations.length > 0 ? setRecommendations([]) : navigate(-1)} />
          <div className="md:mb-6 max-md:fixed max-md:z-40 max-md:bottom-4 max-md:w-full max-md:px-0 max-md:left-1/2 max-md:-translate-x-1/2">
            <GPTResponder setRecommendations={setRecommendations} setRecommendationsLoading={setRecommendationsLoading} />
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

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* {1 === 1 ? ( */}
            {recommendationsLoading ? (
              // Show skeletons while loading recommendations
              Array.from({ length: 3 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))
            ) : filteredProducts.length === 0 ? (
              <p className="text-center text-gray-600">No products match your criteria.</p>
            ) : (
              (recommendations.length > 0 ? recommendations : filteredProducts).map((product) => (
                <Link to={`/product/${product.id}`} key={product.id}>
                  <ProductCard product={product} addToCart={addToCart} />
                </Link>
              ))
            )}
          </div>

        </div>
      </section>
    </div>
  );
}

export default ProductPage;