
import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { addAppointment } from '../features/appointments/appointmentSlice'
import { getDoctors } from '../data'
import PageHeaderBg from '../components/PageHeaderBg'
import './Appointment.css'

const Appointment = () => {
  const dispatch = useDispatch()

  const [searchParams] = useSearchParams()
  const preselectedDoctor = searchParams.get('doctor') || ''
  const doctors = useMemo(() => getDoctors(), [])

  const [formData, setFormData] = useState({
    patientName: '',
    age: '',
    gender: '',
    phone: '',
    email: '',
    doctor: preselectedDoctor,
    date: '',
    time: '',
    reason: '',
  })

  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}

    if (!formData.patientName.trim()) {
      newErrors.patientName = 'Name is required'
    }

    if (!formData.age || formData.age < 1 || formData.age > 120) {
      newErrors.age = 'Valid age is required'
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    }

    if (!formData.doctor) {
      newErrors.doctor = 'Please select a doctor'
    }

    if (!formData.date) {
      newErrors.date = 'Date is required'
    }

    if (!formData.time) {
      newErrors.time = 'Time is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validate()) return

    const newAppointment = {
      ...formData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      status: 'Upcoming',
    }

    // Save through Redux Toolkit.
    // The appointmentSlice also saves appointments to localStorage.
    dispatch(addAppointment(newAppointment))

    setSubmitted(true)
  }

  const handleReset = () => {
    setFormData({
      patientName: '',
      age: '',
      gender: '',
      phone: '',
      email: '',
      doctor: '',
      date: '',
      time: '',
      reason: '',
    })

    setSubmitted(false)
    setErrors({})
  }

  if (submitted) {
    return (
      <div className="appointment-page">
        <div className="page-header">
          <PageHeaderBg />
          <div className="container">
            <h1>Book Appointment</h1>
            <p>Schedule your visit with our expert doctors</p>
          </div>
        </div>

        <div className="container">
          <div className="success-message">
            <div className="success-icon">✅</div>
            <h2>Appointment Booked Successfully!</h2>

            <div className="success-details">
              <p>
                <strong>Patient:</strong> {formData.patientName}
              </p>
              <p>
                <strong>Doctor:</strong> {formData.doctor}
              </p>
              <p>
                <strong>Date:</strong> {formData.date}
              </p>
              <p>
                <strong>Time:</strong> {formData.time}
              </p>
            </div>

            <p className="success-note">
              Your appointment has been saved. Please arrive 15
              minutes before your appointment time.
            </p>

            <button
              className="btn btn-primary"
              onClick={handleReset}
            >
              Book Another Appointment
            </button>
          </div>
        </div>
      </div>
    )
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="appointment-page">
      <div className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Book Appointment</h1>
          <p>Schedule your visit with our expert doctors</p>
        </div>
      </div>

      <div className="container">
        <div className="appointment-wrapper">
          <div className="appointment-form-card">
            <h2>📋 Appointment Details</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient Name *</label>
                  <input
                    type="text"
                    name="patientName"
                    value={formData.patientName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={errors.patientName ? 'error' : ''}
                  />
                  {errors.patientName && (
                    <span className="error-text">
                      {errors.patientName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Age *</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    min="1"
                    max="120"
                    className={errors.age ? 'error' : ''}
                  />
                  {errors.age && (
                    <span className="error-text">
                      {errors.age}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={errors.gender ? 'error' : ''}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <span className="error-text">
                      {errors.gender}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={errors.phone ? 'error' : ''}
                  />
                  {errors.phone && (
                    <span className="error-text">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="form-group">
                  <label>Select Doctor *</label>
                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    className={errors.doctor ? 'error' : ''}
                  >
                    <option value="">Choose a doctor</option>
                    {doctors
                      .filter((d) => d.availability === 'Available')
                      .map((doc) => (
                        <option key={doc.id} value={doc.name}>
                          {doc.name} - {doc.specialization}
                        </option>
                      ))}
                  </select>
                  {errors.doctor && (
                    <span className="error-text">
                      {errors.doctor}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Preferred Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={today}
                    className={errors.date ? 'error' : ''}
                  />
                  {errors.date && (
                    <span className="error-text">
                      {errors.date}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label>Preferred Time *</label>
                  <select
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className={errors.time ? 'error' : ''}
                  >
                    <option value="">Select time slot</option>
                    {[
                      '09:00 AM',
                      '09:30 AM',
                      '10:00 AM',
                      '10:30 AM',
                      '11:00 AM',
                      '11:30 AM',
                      '12:00 PM',
                      '02:00 PM',
                      '02:30 PM',
                      '03:00 PM',
                      '03:30 PM',
                      '04:00 PM',
                      '04:30 PM',
                      '05:00 PM',
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  {errors.time && (
                    <span className="error-text">
                      {errors.time}
                    </span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label>Reason for Visit</label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Briefly describe your symptoms or reason for visit..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  📅 Book Appointment
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReset}
                >
                  Reset Form
                </button>
              </div>
            </form>
          </div>

          <div className="appointment-info">
            <div className="info-card">
              <h3>🕐 Visiting Hours</h3>
              <ul>
                <li>
                  <strong>Mon - Fri:</strong> 9:00 AM - 7:00 PM
                </li>
                <li>
                  <strong>Saturday:</strong> 9:00 AM - 2:00 PM
                </li>
                <li>
                  <strong>Sunday:</strong> Emergency Only
                </li>
              </ul>
            </div>

            <div className="info-card">
              <h3>📞 Emergency Contact</h3>
              <p>For emergencies, call us directly:</p>
              <a
                href="tel:+15559110000"
                className="emergency-number"
              >
                +1 (555) 911-0000
              </a>
              <p className="available-24">Available 24/7</p>
            </div>

            <div className="info-card">
              <h3>📋 What to Bring</h3>
              <ul>
                <li>✅ Valid ID proof</li>
                <li>✅ Previous medical records</li>
                <li>✅ Insurance card (if applicable)</li>
                <li>✅ List of current medications</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Appointment
