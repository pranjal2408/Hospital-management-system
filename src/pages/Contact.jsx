import { useState } from 'react'
import PageHeaderBg from '../components/PageHeaderBg'
import './Contact.css'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="contact-page">
      <div className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Contact Us</h1>
          <p>We'd love to hear from you. Get in touch with us!</p>
        </div>
      </div>

      <div className="container">
        <div className="contact-grid">
          <div className="contact-info-section">
            <h2>Get In Touch</h2>
            <p className="contact-intro">Have questions or need assistance? Reach out to us through any of the following channels.</p>

            <div className="contact-cards">
              <div className="contact-card">
                <span className="cc-icon">📍</span>
                <div>
                  <h4>Our Address</h4>
                  <p>123 Health Street, Medical City, MC 56789</p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon">📞</span>
                <div>
                  <h4>Phone Number</h4>
                  <p>+1 (555) 123-4567</p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon">📧</span>
                <div>
                  <h4>Email Address</h4>
                  <p>info@medicare.com</p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon">⏰</span>
                <div>
                  <h4>Working Hours</h4>
                  <p>Mon - Fri: 8:00 AM - 8:00 PM</p>
                  <p>Sat: 9:00 AM - 2:00 PM</p>
                </div>
              </div>
            </div>

            <div className="emergency-section">
              <div className="emergency-card">
                <span className="emergency-icon">🚑</span>
                <div>
                  <h4>Emergency Helpline</h4>
                  <a href="tel:+15559110000" className="emergency-phone">+1 (555) 911-0000</a>
                  <p>Available 24/7 for emergencies</p>
                </div>
              </div>
            </div>

            <div className="map-placeholder">
              <div className="map-overlay">
                <span className="map-icon">🗺️</span>
                <p>123 Health Street, Medical City</p>
                <p className="map-sub">Interactive map would be displayed here</p>
              </div>
            </div>
          </div>

          <div className="contact-form-section">
            <div className="contact-form-card">
              <h2>📝 Send Us a Message</h2>

              {submitted ? (
                <div className="contact-success">
                  <span className="success-check">✅</span>
                  <h3>Message Sent Successfully!</h3>
                  <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  <button className="btn btn-primary" onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }) }}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Your Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Subject</label>
                    <select name="subject" value={formData.subject} onChange={handleChange} required>
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="appointment">Appointment Query</option>
                      <option value="feedback">Feedback</option>
                      <option value="complaint">Complaint</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Your Message</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Type your message here..."
                      rows="5"
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary submit-btn">Send Message</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
