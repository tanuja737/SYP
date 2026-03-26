import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaWifi, FaBath, FaParking, FaUtensils, FaSnowflake, FaStar, FaHeart, FaRegHeart, FaArrowLeft, FaPhone, FaEnvelope, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { MdBalcony } from 'react-icons/md';
import { roomAPI } from '../../api/roomAPI';
import { favoriteAPI } from '../../api/favoriteAPI';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../utils/imageUtils';
import { useToast } from '../../components/Toast/ToastProvider';
import './RoomDetails.css';

const facilityIcons = {
  wifi: { icon: <FaWifi />, label: "WiFi" },
  bathroom: { icon: <FaBath />, label: "Bathroom" },
  parking: { icon: <FaParking />, label: "Parking" },
  kitchen: { icon: <FaUtensils />, label: "Kitchen" },
  ac: { icon: <FaSnowflake />, label: "AC" },
  balcony: { icon: <MdBalcony />, label: "Balcony" }
};

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { isAuthenticated, user } = useAuth();
  const toast = useToast();

  useEffect(() => {
    loadRoomDetails();
    if (isAuthenticated()) {
      checkFavoriteStatus();
    }
  }, [id, isAuthenticated]);

  const loadRoomDetails = async () => {
    try {
      const response = await roomAPI.getRoomById(id);
      setRoom(response.data);
    } catch (err) {
      setError('Room not found');
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    try {
      const response = await favoriteAPI.checkFavorite(id);
      setIsFavorite(response.data?.isFavorite || false);
    } catch (err) {
      console.error('Failed to check favorite status:', err);
    }
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated()) {
      toast.info('Please login to add favorites');
      return;
    }

    try {
      if (isFavorite) {
        await favoriteAPI.removeFavorite(id);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await favoriteAPI.addFavorite(id);
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      toast.error(err);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container details-state">
          <p>Loading room details...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="page-wrapper">
        <div className="container details-state">
          <h2>Room not found</h2>
          <p className="details-state-subtitle">The room you're looking for doesn't exist.</p>
          <Link to="/rooms" className="btn btn-primary">Browse Rooms</Link>
        </div>
      </div>
    );
  }

  const isAvailable = Boolean(room.available);
  const locationText = typeof room.location === 'string' ? room.location : '';
  const locationShort = locationText ? locationText.split(',')[0] : '—';

  const rawImages = Array.isArray(room.images) && room.images.length > 0 ? room.images : [room.image].filter(Boolean);
  const images = rawImages.length > 0 ? rawImages.map((img) => getImageUrl(img)) : [getImageUrl(null) || '/placeholder-room.jpg'];
  const nextImage = () => setCurrentImage(prev => (prev + 1) % images.length);
  const prevImage = () => setCurrentImage(prev => (prev - 1 + images.length) % images.length);

  return (
    <div className="room-details-page page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <div className="details-breadcrumb">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
            <FaArrowLeft /> Back
          </button>
        </div>

        {/* Image Gallery */}
        <div className="details-gallery">
          <div className="gallery-main">
            <img src={images[currentImage]} alt={room.title} />
            {images.length > 1 && (
              <>
                <button className="gallery-nav gallery-prev" onClick={prevImage}>
                  <FaChevronLeft />
                </button>
                <button className="gallery-nav gallery-next" onClick={nextImage}>
                  <FaChevronRight />
                </button>
                <div className="gallery-counter">
                  {currentImage + 1} / {images.length}
                </div>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`gallery-thumb ${i === currentImage ? 'active' : ''}`}
                  onClick={() => setCurrentImage(i)}
                >
                  <img src={img} alt={`${room.title} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details-content">
          {/* Main Info */}
          <div className="details-main">
            <div className="details-header">
              <div>
                <div className="details-badges">
                  <span className="badge badge-primary">{room.type}</span>
                  {!isAvailable && <span className="badge badge-danger">Unavailable</span>}
                </div>
                <h1 className="details-title">{room.title}</h1>
                <p className="details-location">{room.location}</p>
              </div>
              <div className="details-rating">
                <FaStar className="star-icon" />
                <span className="rating-value">{room.rating || 0}</span>
                <span className="rating-reviews">({room.reviews_count || 0} reviews)</span>
              </div>
            </div>

            <div className="details-section details-card">
              <h2>About this room</h2>
              <p className="details-description">{room.description || 'No description available.'}</p>
            </div>

            <div className="details-section details-card">
              <h2>Facilities</h2>
              <div className="details-facilities">
                {room.facilities && room.facilities.length > 0 ? (
                  room.facilities.map(f => (
                    <div key={f} className="detail-facility-card">
                      <span className="detail-facility-icon">{facilityIcons[f]?.icon || <FaStar />}</span>
                      <span>{facilityIcons[f]?.label || f}</span>
                    </div>
                  ))
                ) : (
                  <p>No facilities listed</p>
                )}
              </div>
            </div>

            {/* Owner Info */}
            <div className="details-section details-card">
              <h2>Property Owner</h2>
              <div className="owner-card">
                <div className="owner-avatar owner-avatar-fallback">
                  {room.owner?.name?.charAt(0).toUpperCase() || 'O'}
                </div>
                <div className="owner-info">
                  <h3>{room.owner?.name || 'Property Owner'}</h3>
                  <div className="owner-contacts">
                    {room.owner?.phone && (
                      <a href={`tel:${room.owner.phone}`} className="owner-contact">
                        <FaPhone /> {room.owner.phone}
                      </a>
                    )}
                    {room.owner?.email && (
                      <a href={`mailto:${room.owner.email}`} className="owner-contact">
                        <FaEnvelope /> {room.owner.email}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Booking Card */}
          <div className="details-sidebar">
            <div className="booking-card">
              <div className="booking-price">
                <span className="price-amount">NPR {Number(room.price).toLocaleString()}</span>
                <span className="price-period">/month</span>
              </div>
              <div className="booking-divider" />
              <div className="booking-info">
                <div className="booking-info-row">
                  <span>Type</span>
                  <span>{room.type}</span>
                </div>
                <div className="booking-info-row">
                  <span>Location</span>
                  <span>{locationShort}</span>
                </div>
                <div className="booking-info-row">
                  <span>Status</span>
                  <span className={`badge ${isAvailable ? 'badge-success' : 'badge-danger'}`}>
                    {isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
              <Link
                to={isAvailable ? `/booking/${room.id}` : '#'}
                className={`btn btn-primary btn-lg booking-btn ${!isAvailable ? 'disabled' : ''}`}
                onClick={(e) => {
                  if (!isAvailable) {
                    e.preventDefault();
                    return;
                  }

                  if (user?.role === 'owner') {
                    e.preventDefault();
                    toast.error('Owners cannot book a room');
                  }
                }}
              >
                {isAvailable ? 'Book This Room' : 'Currently Unavailable'}
              </Link>
              <button
                className={`btn ${isFavorite ? 'btn-danger' : 'btn-outline'} btn-lg booking-btn`}
                onClick={toggleFavorite}
              >
                {isFavorite ? <><FaHeart /> Remove from Favorites</> : <><FaRegHeart /> Add to Favorites</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetails;
