import React from 'react';
import { Link } from 'react-router-dom';

import { Leaf, Droplets, Shield } from 'lucide-react';

const features = [
  {
    icon: <Leaf className="h-6 w-6" />,
    title: 'Natural Ingredients',
    description:
      'Ethically sourced botanicals and pure active ingredients for gentle yet effective skincare. Our formulations harness the power of nature to promote healthy, radiant skin without harsh chemicals.'
  },
  {
    icon: <Droplets className="h-6 w-6" />,
    title: 'Science-Backed',
    description:
      'Developed with dermatologist-approved ingredients and tested for proven results. Every product combines advanced scientific research with natural elements to deliver visible improvements.'
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: 'Clean Beauty',
    description:
      'Free from harmful chemicals, cruelty-free, and environmentally conscious. We prioritize sustainability in our packaging and ethical sourcing in every step of production.'
  }
];

export function BrandStory() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Intro Section */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-serif mb-6">Our Commitment to Clean Beauty</h2>
          <p className="text-neutral-600 leading-relaxed">
            At our core, we believe in skincare that’s effective, ethical, and empowering. Our mission is
            to redefine beauty by crafting products that deliver real results while staying true to our
            values of sustainability, transparency, and innovation.
          </p>
        </div>

        {/* Image Section */}
        <div className="mt-8">
          <img
            src="https://cdn.pixabay.com/photo/2022/12/31/13/11/fruits-7688632_1280.jpg"
            alt="Clean beauty representation"
            className="w-full h-80 object-cover rounded-lg shadow-md"
          />
        </div>

        <br></br>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-100 mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-medium mb-3">{feature.title}</h3>
              <p className="text-neutral-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
            <Link to="/shop"
            className="px-6 py-3 bg-black text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition"
          >
            Shop Now
          </Link>
        </div>
        {/* Additional Content Section */}
        <div className="mt-16 max-w-4xl mx-auto text-center">
          <h3 className="text-2xl font-serif mb-4">What Makes Us Different?</h3>
          <p className="text-neutral-600 leading-relaxed mb-8">
            Our journey began with a simple idea: to create skincare products that truly care for your skin
            and the planet. From ethical sourcing to recyclable packaging, we’re paving the way for a more
            conscious approach to beauty.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-medium mb-2">Sustainability at Heart</h4>
              <p className="text-neutral-600 leading-relaxed">
                We carefully select eco-friendly ingredients and prioritize sustainability throughout our process.
                Our recyclable packaging and carbon-neutral initiatives reflect our dedication to the planet.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-medium mb-2">Transparency You Can Trust</h4>
              <p className="text-neutral-600 leading-relaxed">
                Every ingredient in our products is disclosed, ensuring complete transparency. We believe in
                empowering our customers with knowledge, so you know exactly what you’re putting on your skin.
              </p>
            </div>
          </div>
        </div>


        {/* Call-to-Action */}
        <div className="text-center mt-16">
          <h4 className="text-xl font-medium mb-4">Ready to Transform Your Skincare Routine?</h4>
          <p className="text-neutral-600 leading-relaxed mb-6">
            Discover our thoughtfully crafted products and join us on the journey to clean, effective, and
            sustainable beauty.
          </p>
          <a
            href="/shop"
            className="px-6 py-3 bg-black text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition"
          >
            Let's Get Started
          </a>
        </div>
      </div>
    </section>
  );
}