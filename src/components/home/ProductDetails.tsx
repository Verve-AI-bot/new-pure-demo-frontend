import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import GPTResponder from '../GPTResponder';
import products from '../products.json';
import { sendProductName } from '@/lib/sendProductContext';
import TopSection from './TopSection';
import ProductCardSkeleton from './ProductCardSkeleton';
import ProductCard, { Product } from './ProductCardComp';
import { getOrCreateSessionId } from '@/lib/helpers';

// type ProductReview = {
//   reviewer: string;
//   rating: number;
//   comment: string;
// };

// type Product = {
//   id: number;
//   name: string;
//   image: string;
//   description: string;
//   price: string;
//   benefits: string[];
//   ingredients: string[];
//   reviews: ProductReview[];
// };

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = React.useState<Product[]>([]);
  const product = products.find((product) => product.id === Number(id)) as Product | undefined;
  const [recommendationsLoading, setRecommendationsLoading] = useState<boolean>(false);
  const [oneLiner, setOneLiner] = useState<string>('')
  const [productQuestions, setProductQuestions] = useState<string[]>([])


  useEffect(() => {
    const postProductContext = async () => {
      if (product) {
        // Simulate fetching recommendations based on the product
        console.log('Sending product name to backend:', product.name);
        const productContextStuff = await sendProductName({ productName: product.name });
        setOneLiner(productContextStuff?.one_liner)
        setProductQuestions(productContextStuff?.dynamic_questions)
        console.log('productstuff', productContextStuff)
      }
    };
    postProductContext();
  }, [product]);

  if (!product) {
    return <p className="text-center text-red-500 mt-10">Product not found.</p>;
  }

  console.log('Recommendations:', recommendations);

  const filteredRecommendations = recommendations.filter(
    (recommendedProduct) => recommendedProduct.id !== Number(id)
  );

  const handleProductDetailsBack = () => {
    setRecommendations([]);
    setOneLiner("")
    setProductQuestions([])
    console.log('Navigating back from ProductDetails');
    getOrCreateSessionId(true); // Force a new session ID when navigating back
    navigate(-1);
  }

  return (
    <div className="md:container mx-auto py-12 md:py-20">
      <div className='max-md:pt-4 md:pb-2'>
        <TopSection onBack={handleProductDetailsBack} showText={false} />
      </div>
      <div className="md:mb-6 max-md:fixed max-md:z-40 max-md:bottom-4 max-md:w-full max-md:px-0 max-md:left-1/2 max-md:-translate-x-1/2">
        <GPTResponder setRecommendations={setRecommendations} setRecommendationsLoading={setRecommendationsLoading} oneLiner={oneLiner} productQuestions={productQuestions} />

      </div>
      {recommendationsLoading ? (
        // Show skeletons while loading recommendations
        Array.from({ length: 3 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))
      ) :
        filteredRecommendations.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRecommendations.map((product) => (
              <Link to={`/product/${product.id}`} onClick={() => {
                setRecommendations([]);
              }} key={product.id}>
                <ProductCard product={product} addToCart={addToCart} />
              </Link>
            ))}
          </div>

        ) :
          <div>


            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Product Image */}
              <img
                src={product.image}
                alt={product.name}
                className="w-full md:w-1/2 max-h-96 object-cover max-md:w-full max-md:aspect-square rounded-lg shadow-md"
              />

              {/* Product Info */}
              <div className="flex flex-col space-y-4 w-full">
                <h1 className="text-2xl md:text-4xl font-bold text-neutral-800">{product.name}</h1>
                <p className="text-neutral-600 text-sm md:text-base">{product.description}</p>

                {/* Benefits */}
                <ul className="list-disc list-inside text-neutral-600 text-sm md:text-base space-y-1">
                  {product.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>

                {/* Ingredients */}
                <div>
                  <h3 className="text-lg md:text-xl font-semibold text-neutral-800 mb-2">Key Ingredients</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.ingredients.map((ingredient, index) => (
                      <span
                        key={index}
                        className="bg-neutral-100 px-3 py-1 rounded-full text-xs md:text-sm text-neutral-600 shadow"
                      >
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-lg md:text-xl font-bold text-neutral-800">
                  Price: {product.price}
                </p>

                <button
                  onClick={() =>
                    addToCart({ id: product.id, name: product.name, price: product.price, quantity: 1, image: product.image })
                  }
                  className="w-full md:w-fit bg-black text-white py-2 px-6 rounded-lg hover:bg-neutral-800 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>


            <div className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-neutral-800 text-center md:text-left mb-4">
                Customer Reviews
              </h2>

              {product.reviews.length > 0 ? (
                <div className="space-y-4">
                  {product.reviews.map((review, index) => (
                    <div
                      key={index}
                      className="p-4 border border-neutral-300 rounded-lg bg-neutral-100"
                    >
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <h3 className="text-md md:text-lg font-semibold text-neutral-800">
                          {review.reviewer}
                        </h3>
                        <p className="text-yellow-500 text-sm md:text-base">
                          {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                        </p>
                      </div>
                      <p className="text-neutral-600 text-sm md:text-base mt-2">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-600 text-center md:text-left mt-4">
                  No reviews yet. Be the first to review this product!
                </p>
              )}
            </div>
          </div>
      }
    </div>
  );
};
