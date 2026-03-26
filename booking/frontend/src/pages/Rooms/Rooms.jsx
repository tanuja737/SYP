import { useState, useEffect } from 'react';
import RoomCard from '../../components/RoomCard/RoomCard';
import { roomAPI } from '../../api/roomAPI';
import { favoriteAPI } from '../../api/favoriteAPI';
import { useAuth } from '../../context/AuthContext';
import { locations, facilityLabels } from '../../data/mockData';
import { FaFilter, FaTimes, FaSlidersH } from 'react-icons/fa';
import { useToast } from '../../components/Toast/ToastProvider';
import './Rooms.css';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    facilities: [],
    type: ''
  });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const { isAuthenticated } = useAuth();
  const toast = useToast();

  // Load rooms
  useEffect(() => {
    loadRooms();
  }, [filters, page]);

  // Load favorites
  useEffect(() => {
    if (isAuthenticated()) {
      loadFavorites();
    }
  }, [isAuthenticated]);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getRooms({
        page,
        limit: 20,
        location: filters.location,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        type: filters.type,
        facilities: filters.facilities,
        available: true
      });

      setRooms(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error) {
      console.error('Failed to load rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const response = await favoriteAPI.getFavoriteIds();
      setFavorites(response.data?.favoriteIds || []);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const toggleFavorite = async (id) => {
    if (!isAuthenticated()) {
      toast.info('Please login to add favorites');
      return;
    }

    try {
      if (favorites.includes(id)) {
        await favoriteAPI.removeFavorite(id);
        setFavorites((prev) => prev.filter((f) => f !== id));
        toast.success('Removed from favorites');
      } else {
        await favoriteAPI.addFavorite(id);
        setFavorites((prev) => [...prev, id]);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error(error);
    }
  };

  const toggleFacility = (facility) => {
    setFilters((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility]
    }));
    setPage(1); // Reset to first page
  };

  const clearFilters = () => {
    setFilters({ location: '', minPrice: '', maxPrice: '', facilities: [], type: '' });
    setPage(1);
  };

  const activeFilterCount = [
    filters.location,
    filters.minPrice,
    filters.maxPrice,
    filters.type,
    ...filters.facilities
  ].filter(Boolean).length;

  return (
    <div className="rooms-page page-wrapper">
      <div className="rooms-page-header">
        <div className="container">
          <h1>Browse Rooms in Dulari</h1>
          <p>Find the perfect room that fits your needs and budget</p>
        </div>
      </div>
      <div className="rooms-layout container">
        {/* Mobile filter toggle */}
        <button className="filter-toggle-btn" onClick={() => setFilterOpen(!filterOpen)}>
          <FaSlidersH /> Filters
          {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
        </button>

        {/* Sidebar Filters */}
        {filterOpen && <div className="filter-overlay" onClick={() => setFilterOpen(false)} />}
        <aside className={`rooms-filters ${filterOpen ? 'open' : ''}`}>
          <div className="filters-header">
            <h3><FaFilter /> Filters</h3>
            {activeFilterCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Clear All
              </button>
            )}
            <button className="filter-close-btn" onClick={() => setFilterOpen(false)}>
              <FaTimes />
            </button>
          </div>

          <div className="filter-section">
            <h4>Location</h4>
            <select
              className="form-select"
              value={filters.location}
              onChange={(e) => {
                setFilters({ ...filters, location: e.target.value });
                setPage(1);
              }}
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <h4>Price Range (NPR)</h4>
            <div className="price-inputs">
              <input
                type="number"
                className="form-input"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => {
                  setFilters({ ...filters, minPrice: e.target.value });
                  setPage(1);
                }}
              />
              <span>—</span>
              <input
                type="number"
                className="form-input"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => {
                  setFilters({ ...filters, maxPrice: e.target.value });
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="filter-section">
            <h4>Room Type</h4>
            <select
              className="form-select"
              value={filters.type}
              onChange={(e) => {
                setFilters({ ...filters, type: e.target.value });
                setPage(1);
              }}
            >
              <option value="">All Types</option>
              <option value="Single Room">Single Room</option>
              <option value="Double Room">Double Room</option>
              <option value="Apartment">Apartment</option>
              <option value="Studio">Studio</option>
              <option value="Shared Room">Shared Room</option>
            </select>
          </div>

          <div className="filter-section">
            <h4>Facilities</h4>
            <div className="facility-checkboxes">
              {Object.entries(facilityLabels).map(([key, label]) => (
                <label key={key} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.facilities.includes(key)}
                    onChange={() => toggleFacility(key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Room Grid */}
        <main className="rooms-main">
          <div className="rooms-results-bar">
            <span className="results-count">
              {loading ? 'Loading...' : `${total} rooms found`}
            </span>
          </div>

          {loading ? (
            <div className="state-center">
              <p>Loading rooms...</p>
            </div>
          ) : rooms.length > 0 ? (
            <div className="rooms-listing-grid">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  isFavorite={favorites.includes(room.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="rooms-empty">
              <div className="rooms-empty-icon"><FaFilter /></div>
              <h3>No rooms found</h3>
              <p>Try adjusting your filters to find more rooms</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Rooms;
