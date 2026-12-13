import { Link } from 'react-router-dom'
import './DoctorCard.css'

const DoctorCard = ({ doctor }) => {
  return (
    <div className="doctor-card">
      <div className="doctor-image">
        <img src={doctor.image} alt={doctor.name} />
        <span className={`status-badge ${doctor.availability === 'Available' ? 'available' : 'unavailable'}`}>
          {doctor.availability}
        </span>
      </div>
      <div className="doctor-info">
        <h3>{doctor.name}</h3>
        <p className="specialization">{doctor.specialization}</p>
        <div className="doctor-meta">
          <span>⏱️ {doctor.experience}</span>
          <span>⭐ {doctor.rating}</span>
        </div>
        <p className="doctor-schedule">{doctor.schedule}</p>
        <div className="doctor-actions">
          <Link to={`/appointment?doctor=${encodeURIComponent(doctor.name)}`} className="btn btn-primary btn-sm">
            Book Now
          </Link>
          <Link to={`/doctors`} className="btn btn-secondary btn-sm">
            View Profile
          </Link>
        </div>
      </div>
    </div>
  )
}

export default DoctorCard
