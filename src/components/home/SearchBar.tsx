import React, { useState, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import { Search } from 'lucide-react';
import products from '../products.json'; // Adjust the path to your products.json file

// Define the type for a product
type Product = {
  id: number;
  name: string;
  price: string;
  image: string;
  collection: string;
};

const fuse = new Fuse(products, { keys: ['name', 'collection'], threshold: 0.4 });

export const SearchBar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [results, setResults] = useState<Product[]>([]);
  const navigate = useNavigate();

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (query.trim().length >= 2) {
      const searchResults = fuse.search(query).map((result) => result.item);
      setResults(searchResults);
    } else {
      setResults([]);
    }
  };

  const handleResultClick = (id: number) => {
    // Navigate to the selected product
    navigate(`/product/${id}`);
    // Clear search input and results
    setSearchQuery('');
    setResults([]);
  };

  return (
    <div className="relative w-64">
      <input
        type="text"
        placeholder="Search products..."
        value={searchQuery}
        onChange={handleSearch}
        className="pl-10 pr-4 py-2 w-full rounded-full border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 transition"
      />
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-600" />

      {/* Search Results */}
      {searchQuery.trim().length >= 2 && (
        <ul className="absolute mt-2 bg-white border border-neutral-300 rounded-lg shadow-lg w-full z-10">
          {results.length > 0 ? (
            results.map((result) => (
              <li
                key={result.id}
                className="flex items-center px-4 py-2 hover:bg-neutral-100 cursor-pointer"
                onClick={() => handleResultClick(result.id)}
              >
                <img
                  src={result.image}
                  alt={result.name}
                  className="w-12 h-12 object-cover rounded-lg mr-4"
                />
                <div>
                  <div className="text-neutral-800 font-medium">{result.name}</div>
                  <div className="text-sm text-neutral-500">{result.price}</div>
                </div>
              </li>
            ))
          ) : (
            <li className="px-4 py-2 text-neutral-500 text-sm">No results found</li>
          )}
        </ul>
      )}
    </div>
  );
};
