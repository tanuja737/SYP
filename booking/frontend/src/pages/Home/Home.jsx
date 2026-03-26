import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaClipboardList, FaKey, FaStar, FaShieldAlt, FaHeadset } from 'react-icons/fa';
import SearchBar from '../../components/SearchBar/SearchBar';
import RoomCard from '../../components/RoomCard/RoomCard';
import { roomAPI } from '../../api/roomAPI';
import { favoriteAPI } from '../../api/favoriteAPI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import './Home.css';

const Home = () => {
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isAuthenticated } = useAuth();
  const toast = useToast();

  useEffect(() => {
    loadFeaturedRooms();
    if (isAuthenticated()) {
      loadFavorites();
    }
  }, [isAuthenticated]);

  const loadFeaturedRooms = async () => {
    try {
      const response = await roomAPI.getRooms({
        page: 1,
        limit: 4,
        available: true
      });
      setFeaturedRooms(response.data || []);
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

  const howItWorks = [
    { icon: <FaSearch />, title: "Search Rooms", description: "Browse through hundreds of available rooms in Dulari with our easy-to-use search." },
    { icon: <FaClipboardList />, title: "Compare & Choose", description: "View room details, amenities, photos, and reviews to find your perfect match." },
    { icon: <FaKey />, title: "Book & Move In", description: "Book your chosen room instantly and move in on your preferred date." }
  ];

  const stats = [
    { value: "500+", label: "Rooms Listed" },
    { value: "1,200+", label: "Happy Tenants" },
    { value: "200+", label: "Property Owners" },
    { value: "4.8★", label: "Average Rating" }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-content container">
          <div className="hero-badge">#1 Room Rental Platform in Dulari</div>
          <h1 className="hero-title">
            Find Your Perfect<br />
            <span className="hero-title-highlight">Room in Dulari</span>
          </h1>
          <p className="hero-subtitle">
            Discover comfortable, affordable rooms in Dulari, Morang, Nepal.
            Whether you're a student, professional, or family — we've got you covered.
          </p>
          <div className="hero-search">
            <SearchBar />
          </div>
          <div className="hero-stats">
            {stats.map((stat, i) => (
              <div key={i} className="hero-stat">
                <span className="hero-stat-value">{stat.value}</span>
                <span className="hero-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Rooms</h2>
              <p className="section-subtitle">Hand-picked rooms with the best ratings and facilities</p>
            </div>
            <Link to="/rooms" className="btn btn-outline">
              View All Rooms →
            </Link>
          </div>

          {loading ? (
            <div className="state-center">
              <p>Loading featured rooms...</p>
            </div>
          ) : featuredRooms.length > 0 ? (
            <div className="rooms-grid">
              {featuredRooms.map((room) => (
                <div key={room.id} className="featured-room-item">
                  <RoomCard
                    room={room}
                    isFavorite={favorites.includes(room.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="state-center">
              <p>No rooms available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section how-it-works-section">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Find and book your ideal room in just three simple steps</p>
          </div>
          <div className="steps-grid">
            {howItWorks.map((step, i) => (
              <div key={i} className="step-card">
                <div className="step-number">{i + 1}</div>
                <div className="step-icon">{step.icon}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section why-section">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">Why Choose StayOra?</h2>
            <p className="section-subtitle">We make room hunting simple, safe, and delightful</p>
          </div>
          <div className="why-grid">
            <div className="why-card">
              <FaStar className="why-icon" />
              <h3>Verified Listings</h3>
              <p>Every room is verified to ensure quality and accuracy of information.</p>
            </div>
            <div className="why-card">
              <FaShieldAlt className="why-icon" />
              <h3>Safe & Secure</h3>
              <p>Your personal information and bookings are protected with top security.</p>
            </div>
            <div className="why-card">
              <FaHeadset className="why-icon" />
              <h3>24/7 Support</h3>
              <p>Our dedicated team is always ready to help you with any queries.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Are You a Property Owner?</h2>
            <p>List your rooms on StayOra and reach thousands of potential tenants in Dulari.</p>
            <Link to="/register" className="btn btn-lg cta-btn">
              List Your Property →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
