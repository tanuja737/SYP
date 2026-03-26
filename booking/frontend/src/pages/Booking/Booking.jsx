import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import { roomAPI } from '../../api/roomAPI';
import { bookingAPI } from '../../api/bookingAPI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import './Booking.css';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [booked, setBooked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    moveIn: '',
    message: ''
  });

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    // Load room details
    loadRoomDetails();
  }, [id, isAuthenticated, navigate]);

  const loadRoomDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await roomAPI.getRoomById(id);
      setRoom(response.data);

      // Pre-fill form with user data if available
      if (user) {
        setFormData(prev => ({
          ...prev,
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || ''
        }));
      }
    } catch (err) {
      setError('Room not found or failed to load');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (user?.role === 'owner') {
      toast.error('Owners cannot book a room');
      return;
    }

    setSubmitting(true);

    try {
      // Create booking request
      await bookingAPI.createBooking({
        roomId: parseInt(id),
        tenantName: formData.name,
        tenantEmail: formData.email,
        tenantPhone: formData.phone,
        checkInDate: formData.moveIn,
        message: formData.message
      });

      toast.success('Booking request sent');
      setBooked(true);
    } catch (err) {
      console.error('Booking error:', err);
      const message =
        (typeof err === 'string' && err) ||
        err?.message ||
        err?.error ||
        'Failed to submit booking. Please try again.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated()) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ textAlign: 'center', padding: '100px 24px' }}>
          <h2>Please Login</h2>
          <p style={{ margin: '16px 0' }}>You need to be logged in to make a booking.</p>
          <Link to="/login" className="btn btn-primary">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ textAlign: 'center', padding: '100px 24px' }}>
          <p>Loading room details...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ textAlign: 'center', padding: '100px 24px' }}>
          <h2>Room not found</h2>
          <p style={{ margin: '16px 0' }}>{error || 'The room you are looking for does not exist.'}</p>
          <Link to="/rooms" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Rooms</Link>
        </div>
      </div>
    );
  }

  if (booked) {
    return (
      <div className="page-wrapper">
        <div className="booking-success">
          <div className="success-content">
            <FaCheckCircle className="success-icon" />
            <h1>Booking Request Sent!</h1>
            <p>Your booking request for <strong>{room.title}</strong> has been submitted successfully. The property owner will review and respond to your request shortly.</p>
            <div className="success-actions">
              <Link to="/rooms" className="btn btn-primary">Browse More Rooms</Link>
              <Link to="/" className="btn btn-outline">Go Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const roomImage = room.images && room.images.length > 0 ? room.images[0] : room.image;

  return (
    <div className="booking-page page-wrapper">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
          <FaArrowLeft /> Back
        </button>

        <div className="booking-layout">
          {/* Booking Form */}
          <div className="booking-form-section">
            <h1>Complete Your Booking</h1>
            <p className="booking-subtitle">Fill in your details to send a booking request to the owner.</p>

            <form onSubmit={handleSubmit} className="booking-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-row-grid">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-input"
                    placeholder="+977-98XXXXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Move-in Date</label>
                <input
                  type="date"
                  name="moveIn"
                  className="form-input"
                  value={formData.moveIn}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message to Owner (Optional)</label>
                <textarea
                  name="message"
                  className="form-input"
                  rows="4"
                  placeholder="Any questions or special requirements..."
                  value={formData.message}
                  onChange={handleChange}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Confirm Booking Request'}
              </button>
            </form>
          </div>

          {/* Booking Summary */}
          <div className="booking-summary-section">
            <div className="booking-summary-card">
              <h2>Booking Summary</h2>
              <div className="summary-room">
                <img src={roomImage} alt={room.title} className="summary-room-image" />
                <div>
                  <h3>{room.title}</h3>
                  <p>{room.location}</p>
                </div>
              </div>
              <div className="summary-divider" />
              <div className="summary-details">
                <div className="summary-row">
                  <span>Room Type</span>
                  <span>{room.type}</span>
                </div>
                <div className="summary-row">
                  <span>Monthly Rent</span>
                  <span className="summary-price">NPR {Number(room.price).toLocaleString()}</span>
                </div>
                <div className="summary-row">
                  <span>Owner</span>
                  <span>{room.owner_name || 'Property Owner'}</span>
                </div>
              </div>
              <div className="summary-divider" />
              <div className="summary-total">
                <span>Total (First Month)</span>
                <span>NPR {Number(room.price).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
