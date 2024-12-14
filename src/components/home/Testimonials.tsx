import React from 'react';
import { Star } from 'lucide-react';
import { Carousel } from '../ui/Carousel';

const testimonials = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Verified Customer',
    content:
      'The results Ive seen with these products are incredible. My skin has never felt better!',
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80',
  },
  {
    id: 2,
    name: 'Emily Chen',
    role: 'Beauty Enthusiast',
    content:
      'Finally found a skincare line thats both clean and effective. The transparency about ingredients is refreshing.',
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80',
  },
  {
    id: 3,
    name: 'Michael Rodriguez',
    role: 'Skincare Expert',
    content:
      'As someone whos tried countless products, this range stands out for its quality and results.',
    rating: 5,
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80',
  },
];

function TestimonialCard({
  testimonial,
}: {
  testimonial: (typeof testimonials)[0];
}) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-sm">
      <div className="flex items-center mb-6">
        <img
          src={testimonial.image}
          alt={testimonial.name}
          className="w-12 h-12 rounded-full object-cover mr-4"
        />
        <div>
          <h4 className="font-medium">{testimonial.name}</h4>
          <p className="text-sm text-neutral-600">{testimonial.role}</p>
        </div>
      </div>
      <div className="flex mb-4">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-current text-yellow-400" />
        ))}
      </div>
      <p className="text-neutral-700">{testimonial.content}</p>
    </div>
  );
}

export function Testimonials() {
  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold text-center mb-8">
        What Our Customers Say
      </h2>
      <Carousel items={[]}>
        {testimonials.map((testimonial) => (
          <TestimonialCard key={testimonial.id} testimonial={testimonial} />
        ))}
      </Carousel>
    </section>
  );
}
