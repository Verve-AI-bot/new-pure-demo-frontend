import React, { useState, ChangeEvent, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import { Search } from 'lucide-react';

// Define the type for a product
type Product = {
  id: number;
  name: string;
};

// Mock product data
const mockProducts: Product[] = [
  { id: 1, name: 'Hydration Serum' },
  { id: 2, name: 'Glow Boost' },
  { id: 3, name: 'Rejuvenating Eye Cream' },
  { id: 4, name: 'Soothing Face Mask' },
  { id: 5, name: 'Daily Moisturizer' },
  { id: 6, name: 'Exfoliating Scrub' },
];

const fuse = new Fuse(mockProducts, { keys: ['name'], threshold: 0.4 });

export const SearchBar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [results, setResults] = useState<{ id: number; name: string }[]>([]);
  const navigate = useNavigate();

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (query.trim()) {
      const searchResults = fuse.search(query).map((result) => result.item);
      setResults(searchResults);
    } else {
      setResults([]);
    }
  };

  const handleResultClick = (id: number) => {
    navigate(`/product/${id}`);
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
      {results.length > 0 && (
        <ul className="absolute mt-2 bg-white border border-neutral-300 rounded-lg shadow-lg w-full z-10">
          {results.map((result) => (
            <li
              key={result.id}
              className="px-4 py-2 hover:bg-neutral-100 cursor-pointer"
              onClick={() => handleResultClick(result.id)}
            >
              {result.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};