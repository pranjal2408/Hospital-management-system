/**
 * Shared helpers for the test-suite (this file has no tests of its own).
 *
 * - createDb()          -> fresh sample data for every test
 * - installFakeApi(db)  -> replaces global.fetch with a tiny in-memory
 *                          json-server clone (GET / POST / PATCH / DELETE)
 * - renderAt(route)     -> renders the real <AppRoutes /> with all providers
 */
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { ThemeProvider } from '../context/ThemeContext'
import { HospitalProvider } from '../context/HospitalContext'
import { AppRoutes } from '../App'

export const createDb = () => ({
  doctors: [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiologist',
      experience: '12 years',
      availability: 'Available',
      rating: 4.9,
      image: 'https://example.com/sarah.jpg',
      schedule: 'Mon - Fri, 9:00 AM - 5:00 PM',
      email: 'sarah.johnson@medicare.com',
      phone: '+1 (555) 101-2001',
      location: 'New York, USA',
      education: 'MD Cardiology',
      languages: ['English', 'Spanish'],
      consultationFee: 150,
      bio: 'Preventive cardiology specialist.',
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialization: 'Neurologist',
      experience: '15 years',
      availability: 'On Leave',
      rating: 4.8,
      image: 'https://example.com/michael.jpg',
      schedule: 'Mon - Wed, 10:00 AM - 6:00 PM',
      email: 'michael.chen@medicare.com',
      phone: '+1 (555) 101-2002',
      location: 'San Francisco, USA',
      education: 'MD Neurology',
      languages: ['English'],
      consultationFee: 180,
      bio: 'Neurology specialist.',
    },
    {
      id: 3,
      name: 'Dr. Priya Patel',
      specialization: 'Dermatologist',
      experience: '9 years',
      availability: 'Available',
      rating: 4.6,
      image: 'https://example.com/priya.jpg',
      schedule: 'Tue - Sat, 9:00 AM - 3:00 PM',
      email: 'priya.patel@medicare.com',
      phone: '+1 (555) 101-2005',
      location: 'Mumbai, India',
      education: 'MD Dermatology',
      languages: ['English', 'Hindi'],
      consultationFee: 130,
      bio: 'Skin specialist.',
    },
  ],
  patient: {
    id: 'PAT-2024-1089',
    name: 'Rajesh Kumar',
    age: 34,
    gender: 'Male',
    bloodGroup: 'B+',
    healthScore: 87,
    image: 'https://example.com/patient.jpg',
  },
  vitals: [
    { id: 1, label: 'Heart Rate', value: '72', unit: 'bpm', status: 'Normal', color: '#e91e63' },
    { id: 2, label: 'SpO2', value: '98', unit: '%', status: 'Normal', color: '#2196f3' },
  ],
  appointments: [
    {
      id: 1,
      patientName: 'Rajesh Kumar',
      doctor: 'Dr. Sarah Johnson',
      specialization: 'Cardiologist',
      date: '2099-01-25',
      time: '10:00 AM',
      reason: 'Routine follow-up',
      status: 'Upcoming',
    },
    {
      id: 2,
      patientName: 'Rajesh Kumar',
      doctor: 'Dr. Priya Patel',
      specialization: 'Dermatologist',
      date: '2099-02-10',
      time: '02:30 PM',
      reason: 'Skin allergy check',
      status: 'Completed',
    },
  ],
  medicalRecords: [
    { id: 1, title: 'ECG Report', date: '2026-07-15', type: 'Diagnostic', result: 'Normal sinus rhythm', doctor: 'Dr. Sarah Johnson', notes: 'Resting ECG normal.' },
    { id: 2, title: 'Blood Test - CBC', date: '2026-07-10', type: 'Lab Report', result: 'All values within range', doctor: 'Dr. Michael Chen', notes: '' },
  ],
  prescriptions: [
    { id: 1, medicine: 'Amlodipine 5mg', dosage: 'Once daily', duration: '30 days', prescribedBy: 'Dr. Sarah Johnson', time: 'Morning', status: 'Active', progress: 65, refillRequested: false },
    { id: 2, medicine: 'Metformin 500mg', dosage: 'Twice daily', duration: '30 days', prescribedBy: 'Dr. Michael Chen', time: 'With meals', status: 'Completed', progress: 100, refillRequested: false },
  ],
  reminders: [
    { id: 1, text: 'Take Metformin with dinner', time: '8:00 PM', done: false },
  ],
  activity: [
    { id: 1, day: 'Mon', steps: 6500 },
    { id: 2, day: 'Tue', steps: 8200 },
  ],
  contactMessages: [],
})

const json = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => (data === undefined ? '' : JSON.stringify(data)),
})

/**
 * Minimal in-memory json-server. Collections are arrays, "patient" is a
 * single object. `failing` lets a test force specific endpoints to return 500
 * (e.g. { 'POST /appointments': true }).
 */
export const installFakeApi = (db, { failing = {} } = {}) => {
  let nextId = 1000

  const handler = vi.fn(async (url, options = {}) => {
    const method = (options.method || 'GET').toUpperCase()
    const { pathname } = new URL(String(url))
    const [, collection, id] = pathname.split('/')

    if (failing[`${method} /${collection}`]) {
      return json({ error: 'boom' }, 500)
    }

    const data = db[collection]
    if (data === undefined) return json({}, 404)

    if (method === 'GET') {
      if (!Array.isArray(data)) return json(data)
      if (id) {
        const found = data.find(item => String(item.id) === id)
        return found ? json(found) : json({}, 404)
      }
      return json(data)
    }

    if (method === 'POST') {
      const created = { id: nextId++, ...JSON.parse(options.body) }
      data.push(created)
      return json(created, 201)
    }

    if (method === 'PATCH') {
      const index = data.findIndex(item => String(item.id) === id)
      if (index === -1) return json({}, 404)
      data[index] = { ...data[index], ...JSON.parse(options.body) }
      return json(data[index])
    }

    if (method === 'DELETE') {
      const index = data.findIndex(item => String(item.id) === id)
      if (index === -1) return json({}, 404)
      data.splice(index, 1)
      return json(undefined)
    }

    return json({}, 405)
  })

  global.fetch = handler
  return handler
}

export const renderAt = (route) =>
  render(
    <ThemeProvider>
      <HospitalProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </HospitalProvider>
    </ThemeProvider>
  )

/** Returns a calls-list helper: which [method, path] pairs did the app request? */
export const requestsMade = (fetchMock) =>
  fetchMock.mock.calls.map(([url, options = {}]) => ({
    method: (options.method || 'GET').toUpperCase(),
    path: new URL(String(url)).pathname,
    body: options.body ? JSON.parse(options.body) : undefined,
  }))
