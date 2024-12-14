import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { SearchBar } from '../home/SearchBar';

export const Header: React.FC = () => {
  return (
    <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <Link to="/" className="text-2xl font-serif font-bold text-neutral-900">
            pure
          </Link>

          {/* Navigation and Search Section */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Navigation Links */}
            <nav className="flex space-x-8">
              <Link
                to="/shop"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                Shop
              </Link>
              <Link
                to="/collections"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                Collections
              </Link>
              <Link
                to="/about"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                About
              </Link>
              <Link
                to="/contactus"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                Contact Us
              </Link>
              <Link
                to="/cart"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
               Cart
              </Link>

            </nav>

            {/* SearchBar Component */}
            <SearchBar />
          </div>

          {/* Icon Buttons Section */}
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              className="p-2 flex items-center justify-center rounded-full border border-neutral-300 hover:border-neutral-600"
            >
              <User className="h-5 w-5 text-neutral-600" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="p-2 flex items-center justify-center rounded-full border border-neutral-300 hover:border-neutral-600"
            >
              <ShoppingBag className="h-5 w-5 text-neutral-600" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
