import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RoomCard from '../../components/RoomCard/RoomCard';
import { favoriteAPI } from '../../api/favoriteAPI';
import { useAuth } from '../../context/AuthContext';
import { FaHeart } from 'react-icons/fa';
import { useToast } from '../../components/Toast/ToastProvider';
import './Favorites.css';

const Favorites = () => {
  const [favoriteRooms, setFavoriteRooms] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    // Check if user is authenticated
    if (authLoading) {
      return;
    }

    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    loadFavorites();
  }, [isAuthenticated, navigate, authLoading]);

  const loadFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await favoriteAPI.getFavorites();
      setFavoriteRooms(response.data || []);

      // Extract IDs for quick lookup
      const ids = (response.data || []).map(room => room.id);
      setFavoriteIds(ids);
    } catch (err) {
      console.error('Failed to load favorites:', err);
      const message = err?.message || err?.error || err?.errors || 'Failed to load your favorites. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (id) => {
    try {
      // Remove from favorites
      await favoriteAPI.removeFavorite(id);

      // Update local state
      setFavoriteRooms(prev => prev.filter(room => room.id !== id));
      setFavoriteIds(prev => prev.filter(favId => favId !== id));
      toast.success('Removed from favorites');
    } catch (err) {
      console.error('Failed to remove favorite:', err);
      toast.error(err);
    }
  };

  if (loading) {
    return (
      <div className="favorites-page page-wrapper">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '100px 24px' }}>
            <p>Loading your favorites...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="favorites-page page-wrapper">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '100px 24px' }}>
            <h2>Error</h2>
            <p style={{ margin: '16px 0', color: 'var(--danger)' }}>{error}</p>
            <button className="btn btn-primary" onClick={loadFavorites}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page page-wrapper">
      <div className="container">
        <div className="favorites-header">
          <div className="favorites-title-group">
            <FaHeart className="favorites-icon" />
            <div>
              <h1>Your Favorites</h1>
              <p>{favoriteRooms.length} saved room{favoriteRooms.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>

        {favoriteRooms.length > 0 ? (
          <div className="favorites-grid">
            {favoriteRooms.map(room => (
              <RoomCard
                key={room.id}
                room={room}
                isFavorite={true}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="favorites-empty">
            <div className="favorites-empty-icon">💔</div>
            <h3>No saved rooms yet</h3>
            <p>Start browsing rooms and save the ones you like!</p>
            <Link to="/rooms" className="btn btn-primary">
              Browse Rooms
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
