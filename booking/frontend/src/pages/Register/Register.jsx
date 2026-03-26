import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaPhone, FaLock, FaEye, FaEyeSlash, FaUserTag } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastProvider';
import '../Login/Login.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'seeker'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await register(formData);

      if (result.success) {
        toast.success('Account created');
        // Redirect based on role
        if (formData.role === 'owner') {
          navigate('/owner-dashboard');
        } else {
          navigate('/rooms');
        }
      } else {
        const msg = result.error || 'Registration failed';
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      setError('An error occurred during registration');
      toast.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page-wrapper">
      <div className="auth-container">
        <div className="auth-visual">
          <div className="auth-visual-content">
            <h2>Join StayOra</h2>
            <p>Create your account and start exploring rooms or listing your property.</p>
            <div className="auth-visual-features">
              <div className="auth-feature">✓ Free to register</div>
              <div className="auth-feature">✓ Find rooms in minutes</div>
              <div className="auth-feature">✓ List your property easily</div>
              <div className="auth-feature">✓ Secure and trusted</div>
            </div>
          </div>
        </div>
        <div className="auth-form-section">
          <div className="auth-form-wrapper">
            <div className="auth-header">
              <Link to="/" className="auth-logo">
                Stay<span>Ora</span>
              </Link>
              <h1>Create Account</h1>
              <p>Fill in your details to get started</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-icon-wrapper">
                  <FaUser className="input-icon" />
                  <input
                    type="text"
                    name="name"
                    className="form-input with-icon"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-icon-wrapper">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    className="form-input with-icon"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="input-icon-wrapper">
                  <FaPhone className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    className="form-input with-icon"
                    placeholder="+977-98XXXXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-icon-wrapper">
                  <FaLock className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-input with-icon"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">I am a</label>
                <div className="input-icon-wrapper">
                  <FaUserTag className="input-icon" />
                  <select
                    name="role"
                    className="form-input with-icon"
                    value={formData.role}
                    onChange={handleChange}
                    style={{ appearance: 'none' }}
                  >
                    <option value="seeker">Room Seeker</option>
                    <option value="owner">Property Owner</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Sign In</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
