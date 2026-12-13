
import { useSelector } from 'react-redux'
import PageHeaderBg from '../components/PageHeaderBg'
import './Dashboard.css'

const patient = {
  name: 'Rajesh Kumar',
  id: 'PAT-2024-1089',
  age: 34,
  gender: 'Male',
  bloodGroup: 'B+',
  image:
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
}

const records = [
  { id: 1, title: 'Annual Health Checkup', date: '2026-07-15', type: 'Checkup', result: 'Normal' },
  { id: 2, title: 'Blood Test - CBC', date: '2026-07-15', type: 'Lab Report', result: 'All values within range' },
  { id: 3, title: 'ECG Report', date: '2026-07-15', type: 'Diagnostic', result: 'Normal sinus rhythm' },
  { id: 4, title: 'Chest X-Ray', date: '2026-06-20', type: 'Imaging', result: 'No abnormalities' },
]

const prescriptions = [
  { id: 1, medicine: 'Amlodipine 5mg', dosage: 'Once daily', duration: '30 days', doctor: 'Dr. Sarah Johnson', status: 'Active' },
  { id: 2, medicine: 'Vitamin D3 1000IU', dosage: 'Once daily', duration: '60 days', doctor: 'Dr. Sarah Johnson', status: 'Active' },
  { id: 3, medicine: 'Metformin 500mg', dosage: 'Twice daily', duration: '30 days', doctor: 'Dr. Michael Chen', status: 'Completed' },
]

const Dashboard = () => {
  const appointments = useSelector(
    (state) => state.appointments || []
  )

  const today = new Date().toISOString().split('T')[0]

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        (appointment.status || 'Upcoming') === 'Upcoming' &&
        appointment.date >= today
    )
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(
        `${b.date} ${b.time}`
      )
    )

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === 'Completed'
  )

  const activeMeds = prescriptions.filter(
    (medicine) => medicine.status === 'Active'
  ).length

  const formatDate = (date) => {
    if (!date) return 'Date not selected'

    return new Date(`${date}T12:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  return (
    <div className="dash">
      <div className="dash-header">
        <PageHeaderBg />
        <div className="container">
          <div className="dash-welcome">
            <img
              src={patient.image}
              alt={patient.name}
              className="dash-avatar"
            />
            <div>
              <h1>Welcome back, {patient.name.split(' ')[0]}</h1>
              <p>Here's your health overview</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container dash-container">
        <div className="dash-profile">
          <img src={patient.image} alt={patient.name} />
          <div className="dash-profile-info">
            <h2>{patient.name}</h2>
            <p>Patient ID: {patient.id}</p>
            <div className="dash-tags">
              <span>{patient.age} years</span>
              <span>{patient.gender}</span>
              <span>Blood Group: {patient.bloodGroup}</span>
            </div>
          </div>
        </div>

        <div className="dash-stats-row">
          <div className="dash-stat blue">
            <span>{upcomingAppointments.length}</span>
            <p>Upcoming Appointments</p>
          </div>

          <div className="dash-stat green">
            <span>{completedAppointments.length}</span>
            <p>Completed Appointments</p>
          </div>

          <div className="dash-stat purple">
            <span>{activeMeds}</span>
            <p>Active Medicines</p>
          </div>

          <div className="dash-stat orange">
            <span>{records.length}</span>
            <p>Medical Records</p>
          </div>
        </div>

        <section className="dash-section">
          <h3>Next Appointment</h3>

          {upcomingAppointments.length > 0 ? (
            <div className="dash-next-apt">
              <div>
                <strong>
                  {upcomingAppointments[0].doctor}
                </strong>
                <p>
                  {upcomingAppointments[0].specialization ||
                    'Scheduled Appointment'}
                </p>
                <p>
                  Patient: {upcomingAppointments[0].patientName}
                </p>
              </div>

              <div className="dash-next-details">
                <span>
                  {formatDate(upcomingAppointments[0].date)}
                </span>
                <span>{upcomingAppointments[0].time}</span>
              </div>
            </div>
          ) : (
            <p>No upcoming appointments booked.</p>
          )}
        </section>

        <section className="dash-section">
          <h3>My Appointments</h3>

          {appointments.length > 0 ? (
            <div className="dash-apt-list">
              {[...appointments]
                .sort((a, b) =>
                  `${a.date} ${a.time}`.localeCompare(
                    `${b.date} ${b.time}`
                  )
                )
                .map((appointment) => {
                  const status = appointment.status || 'Upcoming'

                  return (
                    <div
                      className="dash-apt-item"
                      key={appointment.id}
                    >
                      <div className="dash-apt-info">
                        <h4>{appointment.doctor}</h4>
                        <p>
                          Patient: {appointment.patientName}
                        </p>
                        <p>Phone: {appointment.phone}</p>
                        {appointment.reason && (
                          <p>Reason: {appointment.reason}</p>
                        )}
                      </div>

                      <div className="dash-apt-date">
                        <span>{formatDate(appointment.date)}</span>
                        <span>{appointment.time}</span>
                      </div>

                      <span
                        className={`dash-apt-status ${
                          status.toLowerCase()
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                  )
                })}
            </div>
          ) : (
            <p>No appointments booked yet.</p>
          )}
        </section>

        <section className="dash-section">
          <h3>Medical Records</h3>

          <div className="dash-records">
            {records.map((record) => (
              <div className="dash-record" key={record.id}>
                <div>
                  <h4>{record.title}</h4>
                  <p>{record.type} · {formatDate(record.date)}</p>
                </div>
                <span>{record.result}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dash-section">
          <h3>My Prescriptions</h3>

          <div className="dash-rx-list">
            {prescriptions.map((medicine) => (
              <div className="dash-rx-card" key={medicine.id}>
                <div>
                  <h4>{medicine.medicine}</h4>
                  <span
                    className={`dash-apt-status ${
                      medicine.status.toLowerCase()
                    }`}
                  >
                    {medicine.status}
                  </span>
                </div>

                <p>Dosage: {medicine.dosage}</p>
                <p>Duration: {medicine.duration}</p>
                <p>Doctor: {medicine.doctor}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
