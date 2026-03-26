import { useState } from 'react';
import { FaSearch, FaSlidersH } from 'react-icons/fa';
import { locations } from '../../data/mockData';
import './SearchBar.css';

const SearchBar = ({ onSearch }) => {
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch?.({ location, minPrice, maxPrice });
  };

  return (
    <form className="search-bar" onSubmit={handleSearch}>
      <div className="search-field">
        <label className="search-label">Location</label>
        <select
          className="search-input"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>
      <div className="search-divider" />
      <div className="search-field">
        <label className="search-label">Min Price</label>
        <input
          type="number"
          className="search-input"
          placeholder="NPR 0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />
      </div>
      <div className="search-divider" />
      <div className="search-field">
        <label className="search-label">Max Price</label>
        <input
          type="number"
          className="search-input"
          placeholder="NPR 20,000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
      </div>
      <button type="submit" className="search-btn">
        <FaSearch />
        <span>Search</span>
      </button>
    </form>
  );
};

export default SearchBar;
