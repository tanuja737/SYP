import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiMenu, HiX } from 'react-icons/hi';
import { FaHome, FaDoorOpen, FaHeart, FaUserCircle, FaSignOutAlt, FaTachometerAlt, FaBell, FaClipboardList } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../api/notificationAPI';
import './Navbar.css';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, loading: authLoading } = useAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    navigate('/');
  };

  const loadNotifications = async () => {
    if (!isAuthenticated()) return;
    try {
      const response = await notificationAPI.getNotifications(1, 10, false);
      const items = response.data || [];
      setNotifications(items);
      setUnreadCount(items.filter(n => !n.is_read).length);
    } catch (error) {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const handleToggleNotifications = async () => {
    const nextOpen = !notificationsOpen;
    setNotificationsOpen(nextOpen);
    if (nextOpen) {
      await loadNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      // Ignore
    }
  };

  const handleMarkRead = async (notificationId) => {
    try {
      await notificationAPI.markRead(notificationId);
      setNotifications(prev => prev.map(n => (
        n.id === notificationId ? { ...n, is_read: true } : n
      )));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      // Ignore
    }
  };

  useEffect(() => {
    if (authLoading || !isAuthenticated()) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    loadNotifications();
  }, [authLoading, isAuthenticated]);

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin-dashboard';
    if (user.role === 'owner') return '/owner-dashboard';
    return '/rooms';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon"></span>
          <span className="logo-text">Stay<span className="logo-highlight">Ora</span></span>
        </Link>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <Link
            to="/"
            className={`navbar-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <FaHome /> Home
          </Link>
          <Link
            to="/rooms"
            className={`navbar-link ${isActive('/rooms') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <FaDoorOpen /> Rooms
          </Link>

          {isAuthenticated() && (
            <>
              <Link
                to="/favorites"
                className={`navbar-link ${isActive('/favorites') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <FaHeart /> Favorites
              </Link>
              <Link
                to="/my-bookings"
                className={`navbar-link ${isActive('/my-bookings') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <FaClipboardList /> My Bookings
              </Link>

              {(user?.role === 'admin' || user?.role === 'owner') && (
                <Link
                  to={getDashboardLink()}
                  className={`navbar-link ${location.pathname.includes('dashboard') ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <FaTachometerAlt /> Dashboard
                </Link>
              )}
            </>
          )}

          <div className="navbar-auth">
            {isAuthenticated() ? (
              <>
                <div className="navbar-notifications">
                  <button
                    className="navbar-icon-btn"
                    onClick={handleToggleNotifications}
                    aria-label="Notifications"
                  >
                    <FaBell />
                    {unreadCount > 0 && <span className="navbar-badge">{unreadCount}</span>}
                  </button>
                  {notificationsOpen && (
                    <div className="notifications-panel">
                      <div className="notifications-header">
                        <span>Notifications</span>
                        <button className="btn btn-ghost btn-sm" onClick={handleMarkAllRead}>
                          Mark all read
                        </button>
                      </div>
                      {notifications.length > 0 ? (
                        <div className="notifications-list">
                          {notifications.map(notification => (
                            <div
                              key={notification.id}
                              className={`notification-item ${notification.is_read ? '' : 'unread'}`}
                              onClick={() => handleMarkRead(notification.id)}
                            >
                              <div>
                                <p className="notification-title">{notification.title}</p>
                                <p className="notification-message">{notification.message}</p>
                              </div>
                              <span className="notification-time">
                                {new Date(notification.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="notifications-empty">No notifications yet.</div>
                      )}
                    </div>
                  )}
                </div>
                <div className="navbar-user-pill">
                  <FaUserCircle className="navbar-user-icon" />
                  <span>{user?.name || 'User'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <HiX /> : <HiMenu />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
