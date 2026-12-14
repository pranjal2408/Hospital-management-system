/**
 * REST API Service Layer for MediCare Hospital Management System.
 *
 * All hospital domain data (doctors, appointments, patient profile, vitals,
 * medical records, prescriptions, reminders, activity, and contact messages)
 * is stored and retrieved via the JSON Server REST API.
 *
 * Browser localStorage is ONLY used for UI theme preferences (see ThemeContext.jsx).
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3001'

/**
 * Generic request helper wrapping fetch() with async/await, JSON parsing,
 * spread options, and consistent error handling.
 */
export const apiRequest = async (endpoint, { headers = {}, ...options } = {}) => {
  const url = `${API_BASE_URL}${endpoint}`

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error (${response.status}): Failed to ${options.method || 'GET'} ${endpoint}`)
  }

  // Some DELETE endpoints return an empty body
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

// --- Doctors Endpoints ---
export const fetchDoctors = async () => apiRequest('/doctors')

export const fetchDoctorById = async (id) => apiRequest(`/doctors/${id}`)

// --- Appointments Endpoints (Full CRUD) ---
export const fetchAppointments = async () => apiRequest('/appointments?_sort=date&_order=asc')

export const createAppointment = async (appointmentData) =>
  apiRequest('/appointments', {
    method: 'POST',
    body: JSON.stringify({
      ...appointmentData,
      status: appointmentData.status || 'Upcoming',
      createdAt: new Date().toISOString(),
    }),
  })

export const updateAppointment = async (id, updates) =>
  apiRequest(`/appointments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

export const deleteAppointment = async (id) =>
  apiRequest(`/appointments/${id}`, {
    method: 'DELETE',
  })

// --- Patient & Dashboard Endpoints ---
export const fetchPatientProfile = async () => apiRequest('/patient')

export const fetchVitals = async () => apiRequest('/vitals')

export const fetchMedicalRecords = async () => apiRequest('/medicalRecords?_sort=date&_order=desc')

export const createMedicalRecord = async (recordData) =>
  apiRequest('/medicalRecords', {
    method: 'POST',
    body: JSON.stringify(recordData),
  })

export const fetchPrescriptions = async () => apiRequest('/prescriptions')

export const updatePrescription = async (id, updates) =>
  apiRequest(`/prescriptions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

export const fetchReminders = async () => apiRequest('/reminders')

export const createReminder = async (reminderData) =>
  apiRequest('/reminders', {
    method: 'POST',
    body: JSON.stringify(reminderData),
  })

export const updateReminder = async (id, updates) =>
  apiRequest(`/reminders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

export const fetchActivity = async () => apiRequest('/activity')

// --- Contact Endpoints ---
export const submitContactMessage = async (messageData) =>
  apiRequest('/contactMessages', {
    method: 'POST',
    body: JSON.stringify({
      ...messageData,
      createdAt: new Date().toISOString(),
    }),
  })
