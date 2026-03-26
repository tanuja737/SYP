import { Link } from 'react-router-dom';
import { FaWifi, FaBath, FaParking, FaUtensils, FaSnowflake, FaStar, FaHeart, FaRegHeart } from 'react-icons/fa';
import { MdBalcony } from 'react-icons/md';
import { getImageUrl } from '../../utils/imageUtils';
import './RoomCard.css';

const facilityIcons = {
  wifi: <FaWifi />,
  bathroom: <FaBath />,
  parking: <FaParking />,
  kitchen: <FaUtensils />,
  ac: <FaSnowflake />,
  balcony: <MdBalcony />
};

const RoomCard = ({ room, isFavorite, onToggleFavorite }) => {
  const imageUrl = getImageUrl(room.image);
  const facilities = Array.isArray(room.facilities) ? room.facilities : [];
  const ratingValue = room.rating ?? 0;
  const reviewsValue = room.reviews ?? room.reviews_count ?? 0;
  const priceValue = typeof room.price === 'number' ? room.price : Number(room.price || 0);

  return (
    <div className="room-card card">
      <div className="room-card-image-wrapper">
        <img src={imageUrl || '/placeholder-room.jpg'} alt={room.title} className="room-card-image" loading="lazy" />
        {!room.available && <div className="room-card-badge-unavailable">Unavailable</div>}
        <span className="room-card-type">{room.type}</span>
        {onToggleFavorite && (
          <button
            className="room-card-fav"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(room.id);
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorite ? <FaHeart className="fav-active" /> : <FaRegHeart />}
          </button>
        )}
      </div>
      <div className="room-card-content">
        <div className="room-card-header">
          <h3 className="room-card-title">{room.title}</h3>
          <div className="room-card-rating">
            <FaStar className="star-icon" />
            <span>{ratingValue}</span>
            <span className="room-card-reviews">({reviewsValue})</span>
          </div>
        </div>
        <p className="room-card-location">{room.location}</p>
        <div className="room-card-facilities">
          {facilities.map((f) => (
            <span key={f} className="facility-tag" title={f}>
              {facilityIcons[f]} {f}
            </span>
          ))}
        </div>
        <div className="room-card-footer">
          <div className="room-card-price">
            <span className="price-amount">NPR {priceValue.toLocaleString()}</span>
            <span className="price-period">/month</span>
          </div>
          <Link to={`/rooms/${room.id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
