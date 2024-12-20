import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const collections = [
  {
    id: 'refreshing-toners',
    title: 'Refreshing Toners',
    image: 'https://plus.unsplash.com/premium_photo-1679064286780-d0be45291e3c?q=80&w=3087&auto=format&fit=crop&q=80',
    description: 'Rejuvenate your skin with toners that cleanse and hydrate.',
    priceRange: '$15 - $40',
    highlight: 'Best for removing impurities and tightening pores.',
  },
  {
    id: 'gentle-shampoos',
    title: 'Gentle Shampoos',
    image: 'https://plus.unsplash.com/premium_photo-1679106764781-1387196b5945?q=80&w=3055&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Mild shampoos designed to clean and nourish your hair.',
    priceRange: '$10 - $25',
    highlight: 'Free from sulfates and parabens for everyday use.',
  },
  {
    id: 'daily-essentials',
    title: 'Daily Essentials',
    image: 'https://plus.unsplash.com/premium_photo-1661546615116-83cfa8af5ae3?q=80&w=3131&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Must-have products for your everyday skincare and haircare routine.',
    priceRange: '$5 - $20',
    highlight: 'Affordable and effective solutions for all skin types.',
  },
];

export const FeaturedCollections: React.FC = () => {
  const navigate = useNavigate();

  const handleViewCollection = (id: string) => {
    navigate(`/collections/${id}`);
  };

  return (
    <section className="py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-serif text-center mb-8 text-neutral-800">
          Explore Our Collections
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              className="group cursor-pointer"
            >
              <div className="relative overflow-hidden rounded-lg mb-4 shadow-md hover:shadow-lg transition-shadow bg-white">
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-[350px] object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="text-lg font-medium text-neutral-800 mb-2 group-hover:text-neutral-600 transition-colors">
                {collection.title}
              </h3>
              <p className="text-neutral-600 text-sm mb-2">{collection.description}</p>
              <p className="text-neutral-500 text-xs italic mb-4">{collection.highlight}</p>
              <p className="text-neutral-800 font-semibold mb-4">
                Price Range: {collection.priceRange}
              </p>
              <button
                className="text-blue-500 hover:text-blue-700 transition-colors text-sm underline"
                onClick={() => handleViewCollection(collection.id)}
              >
                View Collection
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
