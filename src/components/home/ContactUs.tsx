import React from 'react';

export function ContactUs() {
  return (
    <section className="py-24 bg-neutral-50">
      <div className="container mx-auto px-4">
        {/* Title Section */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-serif mb-6">Get in Touch</h2>
          <p className="text-neutral-600 leading-relaxed">
            We'd love to hear from you! Whether you have a question about our products, need assistance, 
            or just want to share your skincare journey, we're here to help.
          </p>
        </div>

        {/* Contact Form and Info */}
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <h3 className="text-xl font-medium mb-4">Send Us a Message</h3>
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Your Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Your Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-black"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-black text-white rounded-lg hover:bg-neutral-800 transition"
              >
                Submit
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-xl font-medium mb-4">Contact Information</h3>
            <ul className="space-y-4 text-neutral-600">
              <li>
                <strong>Address:</strong> 123 Skincare Lane, Los Angeles, CA, 90001
              </li>
              <li>
                <strong>Phone:</strong> <a href="tel:+1234567890" className="text-blue-500 hover:underline">+1 (234) 567-890</a>
              </li>
              <li>
                <strong>Email:</strong> <a href="mailto:support@purebeauty.com" className="text-blue-500 hover:underline">support@purebeauty.com</a>
              </li>
              <li>
                <strong>Hours:</strong> Mon - Fri: 9:00 AM - 6:00 PM PST
              </li>
            </ul>

            {/* Return Policy Section */}
            <div className="mt-8">
              <h3 className="text-xl font-medium mb-4">Return Policy</h3>
              <p className="text-neutral-600 leading-relaxed">
                Your satisfaction is our priority. If you are not completely satisfied with your purchase, 
                we accept returns within 30 days of receipt for a full refund or exchange. Please ensure the 
                product is unused and in its original packaging. For assistance, contact our support team at 
                <a href="mailto:support@purebeauty.com" className="text-blue-500 hover:underline"> support@purebeauty.com</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}