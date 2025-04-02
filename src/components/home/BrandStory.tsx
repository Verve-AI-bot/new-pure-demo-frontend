import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Droplets, Shield } from 'lucide-react';

const features = [
  {
    icon: <Leaf className="h-6 w-6" />,
    title: 'Natural Ingredients',
    description:
      'Ethically sourced botanicals and pure active ingredients for gentle yet effective skincare.',
  },
  {
    icon: <Droplets className="h-6 w-6" />,
    title: 'Science-Backed',
    description:
      'Developed with dermatologist-approved ingredients and tested for proven results.',
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: 'Clean Beauty',
    description:
      'Free from harmful chemicals, cruelty-free, and environmentally conscious.',
  }
];

export function BrandStory() {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-xl mx-auto text-center mb-12">
        <h2 className="text-2xl md:text-3xl font-serif mb-4">Our Commitment to Clean Beauty</h2>
        <p className="text-neutral-600 leading-relaxed text-sm md:text-base">
          At our core, we believe in skincare that’s effective, ethical, and empowering.
        </p>
      </div>

      <div className="mb-10">
        <img
          src="https://cdn.pixabay.com/photo/2022/12/31/13/11/fruits-7688632_1280.jpg"
          alt="Clean beauty representation"
          className="w-full max-h-64 object-cover rounded-lg shadow-md"
        />
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {features.map((feature, index) => (
          <div key={index} className="text-center px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-100 mb-4">
              {feature.icon}
            </div>
            <h3 className="text-lg font-medium mb-2">{feature.title}</h3>
            <p className="text-neutral-600 text-sm leading-relaxed">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="text-center mb-14">
        <Link
          to="/shop"
          className="inline-block px-5 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition"
        >
          Shop Now
        </Link>
      </div>

      {/* Additional Info */}
      <div className="text-center max-w-xl mx-auto mb-12">
        <h3 className="text-xl md:text-2xl font-serif mb-3">What Makes Us Different?</h3>
        <p className="text-neutral-600 text-sm md:text-base leading-relaxed mb-6">
          Our journey began with a simple idea: to create skincare products that truly care for your skin and the planet.
        </p>
        <div className="space-y-6 text-left">
          <div>
            <h4 className="text-md font-medium mb-1">Sustainability at Heart</h4>
            <p className="text-neutral-600 text-sm leading-relaxed">
              We carefully select eco-friendly ingredients and prioritize sustainability in everything we do.
            </p>
          </div>
          <div>
            <h4 className="text-md font-medium mb-1">Transparency You Can Trust</h4>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Every ingredient is disclosed so you always know what you’re putting on your skin.
            </p>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="text-center">
        <h4 className="text-lg md:text-xl font-medium mb-2">Ready to Transform Your Skincare Routine?</h4>
        <p className="text-neutral-600 text-sm md:text-base leading-relaxed mb-4">
          Discover our thoughtfully crafted products and join the journey to clean, effective beauty.
        </p>
        <Link
          to="/shop"
          className="inline-block px-5 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition"
        >
          Let's Get Started
        </Link>
      </div>
    </section>
  );
}
