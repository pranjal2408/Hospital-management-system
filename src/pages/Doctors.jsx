import { useState, useMemo } from 'react'
import { getDoctors, specializations } from '../data'
import DoctorCard from '../components/DoctorCard'
import PageHeaderBg from '../components/PageHeaderBg'
import './Doctors.css'

const Doctors = () => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const doctors = useMemo(() => getDoctors(), [])
  const filterOptions = ['All', ...specializations]

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === 'All' || doc.specialization === filter
      return matchesSearch && matchesFilter
    })
  }, [doctors, search, filter])

  return (
    <div className="doctors-page">
      <div className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Our Doctors</h1>
          <p>Meet our team of experienced medical professionals</p>
        </div>
      </div>

      <div className="container">
        <div className="doctors-toolbar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search doctors by name or specialization..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-buttons">
            {filterOptions.map(spec => (
              <button
                key={spec}
                className={`filter-btn ${filter === spec ? 'active' : ''}`}
                onClick={() => setFilter(spec)}
              >{spec}</button>
            ))}
          </div>
        </div>

        <div className="doctors-result-info">
          <p>Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="doctors-page-grid">
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map(doctor => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))
          ) : (
            <div className="no-results">
              <span className="no-results-icon">🔍</span>
              <h3>No doctors found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Doctors
