import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon"></span>
              <span className="logo-text">Stay<span className="logo-highlight">Ora</span></span>
            </div>
            <p className="footer-description">
              Your trusted platform for finding the perfect room in Dulari, Morang, Nepal. 
              Connecting room seekers with property owners since 2025.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Facebook"><FaFacebook /></a>
              <a href="#" className="social-link" aria-label="Twitter"><FaTwitter /></a>
              <a href="#" className="social-link" aria-label="Instagram"><FaInstagram /></a>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/rooms" className="footer-link">Browse Rooms</Link>
            <Link to="/login" className="footer-link">Login</Link>
            <Link to="/register" className="footer-link">Register</Link>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">For Owners</h4>
            <Link to="/owner-dashboard" className="footer-link">List Your Room</Link>
            <Link to="/owner-dashboard" className="footer-link">Owner Dashboard</Link>
            <a href="#" className="footer-link">Pricing Plans</a>
            <a href="#" className="footer-link">Owner FAQ</a>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Contact Us</h4>
            <div className="contact-item">
              <FaMapMarkerAlt />
              <span>Dulari, Morang, Nepal</span>
            </div>
            <div className="contact-item">
              <FaEnvelope />
              <span>info@stayora.com</span>
            </div>
            <div className="contact-item">
              <FaPhone />
              <span>+977-9800000000</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} StayOra. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
