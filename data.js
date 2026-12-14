// Static UI catalog constants for services, specializations, and appointment time slots.
// Dynamic entities (doctors, appointments, patient records) are fetched from the REST API (src/services/api.js).

export const services = [
  { id: 1, title: 'Emergency Care', description: '24/7 emergency medical services with rapid response teams.', icon: '🚑' },
  { id: 2, title: 'Cardiology', description: 'Comprehensive heart care including diagnostics and surgery.', icon: '❤️' },
  { id: 3, title: 'Neurology', description: 'Expert neurological care for brain and spine disorders.', icon: '🧠' },
  { id: 4, title: 'Orthopedics', description: 'Advanced bone and joint treatments and rehabilitation.', icon: '🦴' },
  { id: 5, title: 'Pediatrics', description: 'Compassionate healthcare for infants and children.', icon: '👶' },
  { id: 6, title: 'Dermatology', description: 'Complete skin care and cosmetic dermatology solutions.', icon: '✨' },
  { id: 7, title: 'Ophthalmology', description: 'Advanced eye care from routine check-ups to surgery.', icon: '👁️' },
  { id: 8, title: 'Laboratory', description: 'State-of-the-art diagnostic lab with quick results.', icon: '🔬' },
]

export const specializations = [
  'Cardiologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic Surgeon',
  'Dermatologist',
  'General Surgeon',
  'Gynecologist',
  'ENT Specialist',
  'Ophthalmologist',
]

export const TIME_SLOTS = [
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
]
