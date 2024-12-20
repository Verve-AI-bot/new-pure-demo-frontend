import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, User, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { SearchBar } from '../home/SearchBar';

const collections = [
  { id: 'refreshing-toners', name: 'Refreshing Toners' },
  { id: 'gentle-shampoos', name: 'Gentle Shampoos' },
  { id: 'daily-essentials', name: 'Daily Essentials' },
];

export const Header: React.FC = () => {
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  let dropdownTimeout: ReturnType<typeof setTimeout> | null = null;

  const handleMouseEnter = () => {
    if (dropdownTimeout) {
      clearTimeout(dropdownTimeout);
    }
    setDropdownVisible(true);
  };

  const handleMouseLeave = () => {
    dropdownTimeout = setTimeout(() => {
      setDropdownVisible(false);
    }, 200); // Add a slight delay to prevent accidental closure
  };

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

              {/* Dropdown for Collections */}
              <div
                className="relative"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to="/collections"
                  className="text-neutral-600 hover:text-neutral-900 transition-colors flex items-center"
                >
                  Collections
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Link>

                {/* Dropdown Menu */}
                {isDropdownVisible && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg z-50">
                    <ul className="py-2">
                      {collections.map((collection) => (
                        <li key={collection.id} className="hover:bg-neutral-100">
                          <Link
                            to={`/collections/${collection.id}`}
                            className="block px-4 py-2 text-sm text-neutral-700 hover:text-neutral-900 transition-colors"
                          >
                            {collection.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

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
              <Link
                to="/cart"
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                <ShoppingBag className="h-5 w-5 text-neutral-600" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
