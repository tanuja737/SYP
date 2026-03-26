import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaDoorOpen, FaClipboardList, FaBars, FaTrash, FaBan, FaCheckCircle, FaChartBar } from 'react-icons/fa';
import DashboardSidebar from '../../components/DashboardSidebar/DashboardSidebar';
import { userAPI } from '../../api/userAPI';
import { roomAPI } from '../../api/roomAPI';
import { bookingAPI } from '../../api/bookingAPI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import '../OwnerDashboard/OwnerDashboard.css';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if user is authenticated and is admin
    if (authLoading) {
      return;
    }

    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    // Load data based on active tab
    if (activeTab === 'overview') {
      loadOverviewData();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'rooms') {
      loadRooms();
    } else if (activeTab === 'bookings') {
      loadBookings();
    }
  }, [activeTab, isAuthenticated, user, navigate, authLoading]);

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      const [usersRes, roomsRes, bookingsRes] = await Promise.all([
        userAPI.getUsers(1, 100),
        roomAPI.getRooms({ page: 1, limit: 100 }),
        bookingAPI.getBookings(1, 10)
      ]);

      setAllUsers(usersRes.data || []);
      setAllRooms(roomsRes.data || []);
      setAllBookings(bookingsRes.data || []);
    } catch (err) {
      setError('Failed to load overview data');
      toast.error('Failed to load overview data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getUsers(1, 100);
      setAllUsers(response.data || []);
    } catch (err) {
      setError('Failed to load users');
      toast.error('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadRooms = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getRooms({ page: 1, limit: 100 });
      setAllRooms(response.data || []);
    } catch (err) {
      setError('Failed to load rooms');
      toast.error('Failed to load rooms');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getBookings(1, 100);
      setAllBookings(response.data || []);
    } catch (err) {
      setError('Failed to load bookings');
      toast.error('Failed to load bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to remove this user?')) {
      try {
        await userAPI.deleteUser(id);
        setAllUsers(prev => prev.filter(u => u.id !== id));
        toast.success('User deleted successfully');
      } catch (err) {
        setError('Failed to delete user');
        toast.error('Failed to delete user');
      }
    }
  };

  const handleToggleUserStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
      await userAPI.updateUserStatus(id, newStatus);
      setAllUsers(prev => prev.map(u =>
        u.id === id ? { ...u, status: newStatus } : u
      ));
      toast.success(`User ${newStatus} successfully`);
    } catch (err) {
      setError('Failed to update user status');
      toast.error('Failed to update user status');
    }
  };

  const handleDeleteRoom = async (id) => {
    if (window.confirm('Are you sure you want to remove this listing?')) {
      try {
        await roomAPI.deleteRoom(id);
        setAllRooms(prev => prev.filter(r => r.id !== id));
        toast.success('Room deleted successfully');
      } catch (err) {
        setError('Failed to delete room');
        toast.error('Failed to delete room');
      }
    }
  };

  const stats = [
    { icon: <FaUsers />, value: allUsers.length, label: 'Total Users', color: 'blue' },
    { icon: <FaDoorOpen />, value: allRooms.length, label: 'Total Rooms', color: 'green' },
    { icon: <FaClipboardList />, value: allBookings.length, label: 'Bookings', color: 'amber' },
    { icon: <FaChartBar />, value: allRooms.filter(r => r.available).length, label: 'Available', color: 'red' },
  ];

  const sidebarLinks = [
    { key: 'overview', label: 'Overview', icon: <FaChartBar />, isActive: activeTab === 'overview', onClick: () => setActiveTab('overview') },
    { key: 'users', label: 'Manage Users', icon: <FaUsers />, isActive: activeTab === 'users', onClick: () => setActiveTab('users') },
    { key: 'rooms', label: 'Manage Rooms', icon: <FaDoorOpen />, isActive: activeTab === 'rooms', onClick: () => setActiveTab('rooms') },
    { key: 'bookings', label: 'Bookings', icon: <FaClipboardList />, isActive: activeTab === 'bookings', onClick: () => setActiveTab('bookings') },
  ];

  return (
    <div className="dashboard-page page-wrapper">
      <button className="dashboard-menu-toggle" onClick={() => setSidebarOpen(true)}>
        <FaBars /> Menu
      </button>
      <DashboardSidebar
        title="Admin Panel"
        links={sidebarLinks}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="dashboard-content">
        {/* Tab switcher */}
        <div className="dashboard-tabs">
          <button className={`dashboard-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <FaChartBar /> Overview
          </button>
          <button className={`dashboard-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <FaUsers /> Users
          </button>
          <button className={`dashboard-tab ${activeTab === 'rooms' ? 'active' : ''}`} onClick={() => setActiveTab('rooms')}>
            <FaDoorOpen /> Rooms
          </button>
          <button className={`dashboard-tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
            <FaClipboardList /> Bookings
          </button>
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Admin Dashboard</h1>
            <p className="dashboard-section-desc">Overview of all platform activity.</p>
            <div className="dashboard-stats">
              {stats.map((stat, i) => (
                <div key={i} className="stat-card">
                  <div className={`stat-card-icon ${stat.color}`}>{stat.icon}</div>
                  <div className="stat-card-value">{stat.value}</div>
                  <div className="stat-card-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <h2 className="dashboard-subheading">Recent Bookings</h2>
            {loading ? (
              <div className="state-center">Loading...</div>
            ) : allBookings.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room</th>
                      <th>Tenant</th>
                      <th>Move-in</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBookings.slice(0, 10).map(b => (
                      <tr key={b.id}>
                        <td className="table-strong">{b.room_title || 'Room'}</td>
                        <td>{b.tenant_name}</td>
                        <td>{new Date(b.check_in_date).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${b.status === 'approved' ? 'badge-success' : b.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="state-center">No bookings yet</div>
            )}
          </div>
        )}

        {/* Manage Users */}
        {activeTab === 'users' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Manage Users</h1>
            <p className="dashboard-section-desc">{allUsers.length} registered user{allUsers.length !== 1 ? 's' : ''}</p>
            {loading ? (
              <div className="state-center">Loading...</div>
            ) : allUsers.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map(u => (
                      <tr key={u.id}>
                        <td className="table-strong">{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td>
                          <span className={`badge ${u.role === 'owner' ? 'badge-primary' : 'badge-success'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                            {u.status}
                          </span>
                        </td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="action-btns">
                            <button
                              className="btn btn-ghost btn-sm"
                              title={u.status === 'active' ? 'Suspend' : 'Activate'}
                              onClick={() => handleToggleUserStatus(u.id, u.status)}
                            >
                              {u.status === 'active' ? <FaBan className="icon-warning" /> : <FaCheckCircle className="icon-success" />}
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteUser(u.id)}>
                              <FaTrash className="icon-danger" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="state-center">No users found</div>
            )}
          </div>
        )}

        {/* Manage Rooms */}
        {activeTab === 'rooms' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Manage Room Listings</h1>
            <p className="dashboard-section-desc">{allRooms.length} total listing{allRooms.length !== 1 ? 's' : ''}</p>
            {loading ? (
              <div className="state-center">Loading...</div>
            ) : allRooms.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room Title</th>
                      <th>Owner</th>
                      <th>Price</th>
                      <th>Location</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allRooms.map(room => (
                      <tr key={room.id}>
                        <td className="table-strong">{room.title}</td>
                        <td>{room.owner_name || 'Owner'}</td>
                        <td>NPR {Number(room.price).toLocaleString()}</td>
                        <td>{room.location}</td>
                        <td>{room.type}</td>
                        <td>
                          <span className={`badge ${room.available ? 'badge-success' : 'badge-danger'}`}>
                            {room.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteRoom(room.id)}>
                            <FaTrash className="icon-danger" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="state-center">No rooms found</div>
            )}
          </div>
        )}

        {/* Bookings */}
        {activeTab === 'bookings' && (
          <div className="dashboard-section animate-fade-in">
            <h1>All Booking Records</h1>
            <p className="dashboard-section-desc">Complete history of all bookings on the platform.</p>
            {loading ? (
              <div className="state-center">Loading...</div>
            ) : allBookings.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room</th>
                      <th>Tenant</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Move-in</th>
                      <th>Requested</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b.id}>
                        <td className="table-strong">{b.room_title || 'Room'}</td>
                        <td>{b.tenant_name}</td>
                        <td>{b.tenant_email}</td>
                        <td>{b.tenant_phone}</td>
                        <td>{new Date(b.check_in_date).toLocaleDateString()}</td>
                        <td>{new Date(b.created_at).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${b.status === 'approved' ? 'badge-success' : b.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="state-center">No bookings found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
