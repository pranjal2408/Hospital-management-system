import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,40 C360,100 720,0 1080,60 C1260,80 1380,40 1440,40 L1440,100 L0,100 Z" fill="currentColor"/>
        </svg>
      </div>
      <div className="footer-content container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3><span className="logo-icon">🏥</span> MediCare Hospital</h3>
            <p>Providing world-class healthcare services with compassion and excellence since 1995.</p>
            <div className="social-links">
              <a href="#" className="social-link">📘</a>
              <a href="#" className="social-link">🐦</a>
              <a href="#" className="social-link">📷</a>
              <a href="#" className="social-link">💼</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/doctors">Our Doctors</Link></li>
              <li><Link to="/appointment">Book Appointment</Link></li>
              <li><Link to="/dashboard">Patient Dashboard</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Departments</h4>
            <ul>
              <li><a href="#">Cardiology</a></li>
              <li><a href="#">Neurology</a></li>
              <li><a href="#">Orthopedics</a></li>
              <li><a href="#">Pediatrics</a></li>
              <li><a href="#">Dermatology</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact Info</h4>
            <ul className="contact-info">
              <li>📍 123 Health Street, Medical City, MC 56789</li>
              <li>📞 +1 (555) 123-4567</li>
              <li>📧 info@medicare.com</li>
              <li>🚑 Emergency: +1 (555) 911-0000</li>
              <li>⏰ 24/7 Emergency Services</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} MediCare Hospital. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
