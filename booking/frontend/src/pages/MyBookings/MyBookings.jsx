import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaClipboardList, FaClock, FaCheckCircle, FaTimesCircle, FaFilter, FaHistory } from 'react-icons/fa';
import { bookingAPI } from '../../api/bookingAPI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import './MyBookings.css';

const statusLabels = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected'
};

const statusClass = (status) => {
  if (status === 'approved') return 'badge-success';
  if (status === 'rejected') return 'badge-danger';
  return 'badge-warning';
};

const MyBookings = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('applied');
  const [appliedStatus, setAppliedStatus] = useState('');
  const [requestsStatus, setRequestsStatus] = useState('');
  const [appliedBookings, setAppliedBookings] = useState([]);
  const [requestBookings, setRequestBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState({});
  const [historyMap, setHistoryMap] = useState({});

  const canViewRequests = useMemo(() => user?.role === 'owner' || user?.role === 'admin', [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (!canViewRequests) {
      setActiveTab('applied');
    }
  }, [authLoading, isAuthenticated, navigate, canViewRequests]);

  useEffect(() => {
    if (authLoading || !isAuthenticated()) return;

    if (activeTab === 'applied') {
      loadApplied();
    } else {
      loadRequests();
    }
  }, [activeTab, appliedStatus, requestsStatus, authLoading, isAuthenticated]);

  const loadApplied = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await bookingAPI.getMyBookings(1, 50, appliedStatus);
      setAppliedBookings(response.data || []);
    } catch (err) {
      setError('Failed to load your bookings. Please try again.');
      toast.error('Failed to load your bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await bookingAPI.getBookings(1, 50, requestsStatus);
      setRequestBookings(response.data || []);
    } catch (err) {
      setError('Failed to load booking requests. Please try again.');
      toast.error('Failed to load booking requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking request?')) return;
    try {
      await bookingAPI.deleteBooking(bookingId);
      setAppliedBookings(prev => prev.filter(b => b.id !== bookingId));
      toast.success('Booking request cancelled');
    } catch (err) {
      toast.error(err?.message || err || 'Failed to cancel booking.');
    }
  };

  const toggleHistory = async (bookingId) => {
    const isOpen = !!historyOpen[bookingId];
    setHistoryOpen(prev => ({ ...prev, [bookingId]: !isOpen }));

    if (!isOpen && !historyMap[bookingId]) {
      try {
        const response = await bookingAPI.getBookingHistory(bookingId);
        setHistoryMap(prev => ({ ...prev, [bookingId]: response.data || [] }));
      } catch (err) {
        setHistoryMap(prev => ({ ...prev, [bookingId]: [] }));
      }
    }
  };

  const renderBookingRow = (booking, showActions) => (
    <div key={booking.id} className="booking-card">
      <div className="booking-card-main">
        <div>
          <h3>{booking.room_title}</h3>
          <p className="booking-meta">{booking.location} • NPR {Number(booking.price || 0).toLocaleString()}/month</p>
          <p className="booking-meta">Move-in: {new Date(booking.check_in_date).toLocaleDateString()}</p>
          <p className="booking-meta">Requested on: {new Date(booking.created_at).toLocaleDateString()}</p>
        </div>
        <div className="booking-card-status">
          <span className={`badge ${statusClass(booking.status)}`}>{statusLabels[booking.status] || booking.status}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => toggleHistory(booking.id)}>
            <FaHistory /> History
          </button>
        </div>
      </div>

      {historyOpen[booking.id] && (
        <div className="booking-history">
          {historyMap[booking.id]?.length ? (
            historyMap[booking.id].map(entry => (
              <div key={entry.id} className="history-item">
                <span className="history-status">{entry.old_status} → {entry.new_status}</span>
                <span className="history-meta">by {entry.actor_name} • {new Date(entry.created_at).toLocaleString()}</span>
              </div>
            ))
          ) : (
            <p className="history-empty">No history available.</p>
          )}
        </div>
      )}

      {showActions && booking.status === 'pending' && (
        <div className="booking-actions">
          <button className="btn btn-outline btn-sm" onClick={() => handleCancel(booking.id)}>
            Cancel Request
          </button>
          <Link to={`/rooms/${booking.room_id}`} className="btn btn-primary btn-sm">
            View Room
          </Link>
        </div>
      )}
    </div>
  );

  if (authLoading) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ textAlign: 'center', padding: '100px 24px' }}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ textAlign: 'center', padding: '100px 24px' }}>
          <h2>Please Login</h2>
          <p style={{ margin: '16px 0' }}>You need to be logged in to view bookings.</p>
          <Link to="/login" className="btn btn-primary">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper bookings-page">
      <div className="container">
        <div className="bookings-header">
          <div>
            <h1>My Bookings</h1>
            <p>Track your booking requests and status updates in one place.</p>
          </div>
          <FaClipboardList className="bookings-icon" />
        </div>

        <div className="bookings-tabs">
          <button
            className={`bookings-tab ${activeTab === 'applied' ? 'active' : ''}`}
            onClick={() => setActiveTab('applied')}
          >
            <FaClock /> Applied Rooms
          </button>
          {canViewRequests && (
            <button
              className={`bookings-tab ${activeTab === 'requests' ? 'active' : ''}`}
              onClick={() => setActiveTab('requests')}
            >
              <FaCheckCircle /> Booking Requests
            </button>
          )}
        </div>

        <div className="bookings-filter">
          <FaFilter />
          <select
            value={activeTab === 'applied' ? appliedStatus : requestsStatus}
            onChange={(e) => {
              if (activeTab === 'applied') {
                setAppliedStatus(e.target.value);
              } else {
                setRequestsStatus(e.target.value);
              }
            }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="bookings-loading">Loading bookings...</div>
        ) : activeTab === 'applied' ? (
          appliedBookings.length ? (
            <div className="bookings-list">
              {appliedBookings.map(b => renderBookingRow(b, true))}
            </div>
          ) : (
            <div className="bookings-empty">
              <FaTimesCircle />
              <p>No booking requests found.</p>
            </div>
          )
        ) : (
          requestBookings.length ? (
            <div className="bookings-list">
              {requestBookings.map(b => renderBookingRow(b, false))}
            </div>
          ) : (
            <div className="bookings-empty">
              <FaTimesCircle />
              <p>No booking requests found.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default MyBookings;
