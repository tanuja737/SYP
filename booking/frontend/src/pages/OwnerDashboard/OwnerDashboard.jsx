import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaList, FaClipboardList, FaBars, FaEdit, FaTrash, FaCheck, FaTimes, FaCamera, FaImages, FaCloudUploadAlt } from 'react-icons/fa';
import DashboardSidebar from '../../components/DashboardSidebar/DashboardSidebar';
import { roomAPI } from '../../api/roomAPI';
import { bookingAPI } from '../../api/bookingAPI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import './OwnerDashboard.css';

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('add');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [myRooms, setMyRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [step, setStep] = useState(1); // Multi-step form: 1=Basic, 2=Images, 3=Review
  const [addForm, setAddForm] = useState({
    title: '', price: '', location: '', type: 'Single Room', description: '',
    facilities: []
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [highlightImages, setHighlightImages] = useState([]);
  const [highlightPreviews, setHighlightPreviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if user is authenticated and is an owner
    if (authLoading) {
      return;
    }

    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'owner') {
      navigate('/');
      return;
    }

    // Load data based on active tab
    if (activeTab === 'add') {
      // No data to load for add tab
    } else if (activeTab === 'manage') {
      loadMyRooms();
    } else if (activeTab === 'bookings') {
      loadBookings();
    }
  }, [activeTab, isAuthenticated, user, navigate, authLoading]);

  const loadMyRooms = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getMyRooms();
      setMyRooms(response.data || []);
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
      const response = await bookingAPI.getBookings();
      setBookings(response.data || []);
    } catch (err) {
      setError('Failed to load booking requests');
      toast.error('Failed to load booking requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddChange = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const toggleAddFacility = (f) => {
    setAddForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter(x => x !== f) : [...prev.facilities, f]
    }));
  };

  const validateStep1 = () => {
    if (!addForm.title.trim() || addForm.title.length < 5) {
      setError('Title must be at least 5 characters');
      toast.error('Title must be at least 5 characters');
      return false;
    }
    if (!addForm.price || parseFloat(addForm.price) <= 0) {
      setError('Price must be greater than 0');
      toast.error('Price must be greater than 0');
      return false;
    }
    if (!addForm.location.trim()) {
      setError('Location is required');
      toast.error('Location is required');
      return false;
    }
    setError('');
    return true;
  };

  const goToStep = (stepNum) => {
    if (stepNum === 2 && !validateStep1()) {
      return;
    }
    setStep(stepNum);
    setError('');
  };

  const goBack = () => {
    setStep(prev => Math.max(1, prev - 1));
    setError('');
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleHighlightImagesChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setHighlightImages(files);
      setHighlightPreviews(files.map(file => URL.createObjectURL(file)));
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', addForm.title);
      formData.append('price', parseFloat(addForm.price));
      formData.append('location', addForm.location);
      formData.append('type', addForm.type);
      formData.append('description', addForm.description);

      // Append facilities as array elements
      addForm.facilities.forEach(facility => {
        formData.append('facilities[]', facility);
      });

      if (thumbnail) {
        formData.append('thumbnail', thumbnail);
      }

      if (highlightImages.length > 0) {
        highlightImages.forEach(image => {
          formData.append('images', image);
        });
      }

      await roomAPI.createRoom(formData);

      toast.success('Room added successfully!');
      setAddForm({ title: '', price: '', location: '', type: 'Single Room', description: '', facilities: [] });
      setThumbnail(null);
      setThumbnailPreview(null);
      setHighlightImages([]);
      setHighlightPreviews([]);
      setStep(1); // Reset to step 1
    } catch (err) {
      const msg = err?.message || err?.error || err || 'Failed to add room';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await roomAPI.deleteRoom(id);
        setMyRooms(prev => prev.filter(r => r.id !== id));
        toast.success('Room deleted successfully');
      } catch (err) {
        setError('Failed to delete room');
        toast.error('Failed to delete room');
      }
    }
  };

  const handleBookingAction = async (id, action) => {
    try {
      await bookingAPI.updateBookingStatus(id, action);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: action } : b));
      toast.success(`Booking ${action} successfully`);
    } catch (err) {
      setError('Failed to update booking status');
      toast.error('Failed to update booking status');
    }
  };

  return (
    <div className="dashboard-page page-wrapper">
      <button className="dashboard-menu-toggle" onClick={() => setSidebarOpen(true)}>
        <FaBars /> Menu
      </button>
      <DashboardSidebar
        title="Owner Panel"
        links={[
          { key: 'add', label: 'Add Room', icon: <FaPlus />, isActive: activeTab === 'add', onClick: () => setActiveTab('add') },
          { key: 'manage', label: 'Manage Rooms', icon: <FaList />, isActive: activeTab === 'manage', onClick: () => setActiveTab('manage') },
          { key: 'bookings', label: 'Booking Requests', icon: <FaClipboardList />, isActive: activeTab === 'bookings', onClick: () => setActiveTab('bookings') }
        ]}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="dashboard-content">
        {/* Tab switcher */}
        <div className="dashboard-tabs">
          <button className={`dashboard-tab ${activeTab === 'add' ? 'active' : ''}`} onClick={() => setActiveTab('add')}>
            <FaPlus /> Add Room
          </button>
          <button className={`dashboard-tab ${activeTab === 'manage' ? 'active' : ''}`} onClick={() => setActiveTab('manage')}>
            <FaList /> Manage Rooms
          </button>
          <button className={`dashboard-tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
            <FaClipboardList /> Booking Requests
          </button>
        </div>

        {/* Add Room */}
        {activeTab === 'add' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Add New Room</h1>
            <p className="dashboard-section-desc">Fill in the details to list a new room on StayOra.</p>

            <form onSubmit={handleAddSubmit} className="add-room-form">
              {/* Step Indicators */}
              <div className="owner-stepper" aria-label="Add room steps">
                <div className="owner-stepper-row">
                  <button
                    type="button"
                    className={`owner-step ${step === 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}
                    onClick={() => step > 1 && setStep(1)}
                  >
                    <span className="owner-step-circle">1</span>
                    <span className="owner-step-label">Basic Info</span>
                  </button>

                  <div className={`owner-step-line ${step >= 2 ? 'active' : ''}`} />

                  <button
                    type="button"
                    className={`owner-step ${step === 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}
                    onClick={() => validateStep1() && setStep(2)}
                  >
                    <span className="owner-step-circle">2</span>
                    <span className="owner-step-label">Images</span>
                  </button>

                  <div className={`owner-step-line ${step >= 3 ? 'active' : ''}`} />

                  <button
                    type="button"
                    className={`owner-step ${step === 3 ? 'active' : ''}`}
                    disabled
                  >
                    <span className="owner-step-circle">3</span>
                    <span className="owner-step-label">Review</span>
                  </button>
                </div>
              </div>

              {/* Step 1: Basic Information */}
              {step === 1 && (
                <div className="owner-step-panel">
                  <h3 className="owner-step-title">Room Basic Information</h3>

                  <div className="form-group">
                    <label className="form-label">Room Title *</label>
                    <input
                      type="text"
                      name="title"
                      className="form-input"
                      placeholder="e.g. Spacious Single Room in Kathmandu"
                      value={addForm.title}
                      onChange={handleAddChange}
                      required
                    />
                  </div>

                  <div className="form-row-grid">
                    <div className="form-group">
                      <label className="form-label">Price (NPR/month) *</label>
                      <input
                        type="number"
                        name="price"
                        className="form-input"
                        placeholder="15000"
                        value={addForm.price}
                        onChange={handleAddChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Room Type *</label>
                      <select name="type" className="form-select" value={addForm.type} onChange={handleAddChange}>
                        <option>Single Room</option>
                        <option>Double Room</option>
                        <option>Apartment</option>
                        <option>Studio</option>
                        <option>Shared Room</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Location *</label>
                    <input
                      type="text"
                      name="location"
                      className="form-input"
                      placeholder="e.g. Thamel, Kathmandu"
                      value={addForm.location}
                      onChange={handleAddChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      name="description"
                      className="form-input"
                      rows="4"
                      placeholder="Describe your room features, amenities, and what makes it special..."
                      value={addForm.description}
                      onChange={handleAddChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Facilities</label>
                    <div className="facility-toggle-group">
                      {['wifi', 'bathroom', 'parking', 'kitchen', 'ac', 'balcony'].map(f => (
                        <button
                          key={f}
                          type="button"
                          className={`facility-toggle ${addForm.facilities.includes(f) ? 'active' : ''}`}
                          onClick={() => toggleAddFacility(f)}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="owner-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg owner-actions-primary"
                      onClick={() => goToStep(2)}
                    >
                      Next: Add Images
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Images */}
              {step === 2 && (
                <div className="owner-step-panel">
                  <h3 className="owner-step-title">Add Room Images</h3>
                  <p className="owner-step-desc">Upload a thumbnail and additional images to showcase your room.</p>

                  {/* Thumbnail Upload */}
                  <div className="form-group">
                    <label className="form-label">Thumbnail Image (Main Display)</label>
                    <div className="owner-dropzone">
                      {!thumbnailPreview ? (
                        <>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            className="form-input"
                            id="thumbnail-input"
                            style={{ display: 'none' }}
                          />
                          <label htmlFor="thumbnail-input" className="owner-dropzone-label">
                            <div className="owner-dropzone-icon">
                              <FaCamera />
                            </div>
                            <p className="owner-dropzone-title">Click to upload</p>
                            <p className="owner-dropzone-hint">PNG, JPG up to 5MB</p>
                          </label>
                        </>
                      ) : (
                        <div className="owner-preview-block">
                          <img src={thumbnailPreview} alt="Thumbnail" className="owner-thumb" />
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setThumbnail(null);
                              setThumbnailPreview(null);
                            }}
                          >
                            Change Thumbnail
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Highlight Images */}
                  <div className="form-group">
                    <label className="form-label">Room Highlight Images (up to 10)</label>
                    <div className="owner-dropzone">
                      {highlightPreviews.length === 0 ? (
                        <>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleHighlightImagesChange}
                            className="form-input"
                            id="highlights-input"
                            style={{ display: 'none' }}
                          />
                          <label htmlFor="highlights-input" className="owner-dropzone-label">
                            <div className="owner-dropzone-icon">
                              <FaImages />
                            </div>
                            <p className="owner-dropzone-title">Upload multiple images</p>
                            <p className="owner-dropzone-hint">Up to 10 images</p>
                          </label>
                        </>
                      ) : (
                        <div>
                          <div className="owner-preview-grid">
                            {highlightPreviews.map((preview, idx) => (
                              <div key={idx} className="owner-preview-item">
                                <img
                                  src={preview}
                                  alt={`Highlight ${idx + 1}`}
                                  className="owner-preview-img"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setHighlightImages(prev => prev.filter((_, i) => i !== idx));
                                    setHighlightPreviews(prev => prev.filter((_, i) => i !== idx));
                                  }}
                                  className="owner-preview-remove"
                                >
                                  <FaTimes />
                                </button>
                              </div>
                            ))}
                          </div>
                          {highlightPreviews.length < 10 && (
                            <button
                              type="button"
                              onClick={() => document.getElementById('highlights-input').click()}
                              className="btn btn-ghost"
                            >
                              <FaCloudUploadAlt /> Add More Images
                            </button>
                          )}
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleHighlightImagesChange}
                        className="form-input"
                        id="highlights-input"
                        style={{ display: 'none' }}
                      />
                    </div>
                  </div>

                  <div className="owner-actions owner-actions-split">
                    <button
                      type="button"
                      className="btn btn-ghost btn-lg"
                      onClick={goBack}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={() => goToStep(3)}
                    >
                      Next: Review
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div className="owner-step-panel">
                  <h3 className="owner-step-title">Review Your Room</h3>

                  <div className="owner-review-card">
                    <div className="owner-review-grid">
                      <div>
                        <p className="owner-review-label">Title</p>
                        <p className="owner-review-value">{addForm.title}</p>
                      </div>
                      <div>
                        <p className="owner-review-label">Price</p>
                        <p className="owner-review-value">NPR {parseFloat(addForm.price).toLocaleString()}/month</p>
                      </div>
                      <div>
                        <p className="owner-review-label">Location</p>
                        <p className="owner-review-value">{addForm.location}</p>
                      </div>
                      <div>
                        <p className="owner-review-label">Type</p>
                        <p className="owner-review-value">{addForm.type}</p>
                      </div>
                    </div>

                    {addForm.description && (
                      <div className="owner-review-block">
                        <p className="owner-review-label">Description</p>
                        <p className="owner-review-desc">{addForm.description}</p>
                      </div>
                    )}

                    {addForm.facilities.length > 0 && (
                      <div className="owner-review-block">
                        <p className="owner-review-label">Facilities</p>
                        <div className="owner-review-tags">
                          {addForm.facilities.map(f => (
                            <span key={f} className="owner-review-tag">{f}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {thumbnailPreview && (
                    <div className="owner-review-media">
                      <p className="owner-review-label">Thumbnail</p>
                      <img src={thumbnailPreview} alt="Thumbnail" className="owner-review-thumb" />
                    </div>
                  )}

                  {highlightPreviews.length > 0 && (
                    <div className="owner-review-media">
                      <p className="owner-review-label">Images ({highlightPreviews.length})</p>
                      <div className="owner-review-images">
                        {highlightPreviews.map((preview, idx) => (
                          <img key={idx} src={preview} alt={`Highlight ${idx + 1}`} className="owner-review-img" />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="owner-actions owner-actions-split">
                    <button
                      type="button"
                      className="btn btn-ghost btn-lg"
                      onClick={goBack}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg"
                      disabled={loading}
                    >
                      {loading ? 'Publishing...' : '✓ Publish Room'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Manage Rooms */}
        {activeTab === 'manage' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Manage Your Rooms</h1>
            <p className="dashboard-section-desc">{myRooms.length} room{myRooms.length !== 1 ? 's' : ''} listed</p>

            {loading ? (
              <div className="state-center">Loading...</div>
            ) : myRooms.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room Title</th>
                      <th>Price</th>
                      <th>Location</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myRooms.map(room => (
                      <tr key={room.id}>
                        <td className="table-strong">{room.title}</td>
                        <td>NPR {Number(room.price).toLocaleString()}</td>
                        <td>{room.location}</td>
                        <td>{room.type}</td>
                        <td>
                          <span className={`badge ${room.available ? 'badge-success' : 'badge-danger'}`}>
                            {room.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="btn btn-ghost btn-sm"><FaEdit /></button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteRoom(room.id)}>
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
              <div className="state-center">
                <p>
                  No rooms added yet.{' '}
                  <button type="button" className="link-inline" onClick={() => setActiveTab('add')}>
                    Add your first room
                  </button>
                </p>
              </div>
            )}
          </div>
        )}

        {/* Booking Requests */}
        {activeTab === 'bookings' && (
          <div className="dashboard-section animate-fade-in">
            <h1>Booking Requests</h1>
            <p className="dashboard-section-desc">Review and manage incoming booking requests.</p>

            {loading ? (
              <div className="state-center">Loading...</div>
            ) : bookings.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Room</th>
                      <th>Tenant</th>
                      <th>Move-in</th>
                      <th>Requested</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(booking => (
                      <tr key={booking.id}>
                        <td className="table-strong">{booking.room_title || 'Room'}</td>
                        <td>
                          <div>{booking.tenant_name}</div>
                          <div className="meta-subtext">{booking.tenant_email}</div>
                        </td>
                        <td>{new Date(booking.check_in_date).toLocaleDateString()}</td>
                        <td>{new Date(booking.created_at).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${booking.status === 'approved' ? 'badge-success' : booking.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td>
                          {booking.status === 'pending' ? (
                            <div className="action-btns">
                              <button className="btn btn-sm btn-secondary" onClick={() => handleBookingAction(booking.id, 'approved')}>
                                <FaCheck /> Approve
                              </button>
                              <button className="btn btn-sm btn-danger" onClick={() => handleBookingAction(booking.id, 'rejected')}>
                                <FaTimes /> Reject
                              </button>
                            </div>
                          ) : (
                            <span className="meta-subtext">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="state-center">
                <p>No booking requests yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
