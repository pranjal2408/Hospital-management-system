import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createDb, installFakeApi, renderAt, requestsMade } from './testUtils'

describe('Patient dashboard (single page at /dashboard)', () => {
  const originalFetch = global.fetch
  let db

  beforeEach(() => {
    db = createDb()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  // ------------------------------------------------------------- Profile
  it('greets the patient by first name and shows blood group, age and gender', async () => {
    installFakeApi(db)
    renderAt('/dashboard')

    expect(await screen.findByRole('heading', { name: /Welcome back, Rajesh/ })).toBeInTheDocument()
    expect(screen.getByText('B+')).toBeInTheDocument()
    expect(screen.getByText('34 yrs')).toBeInTheDocument()
    expect(screen.getByText('Male')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Book Appointment/ })).toHaveAttribute('href', '/appointment')
  })

  it('shows the four summary counts computed from the API data', async () => {
    installFakeApi(db)
    renderAt('/dashboard')
    await screen.findByRole('heading', { name: /Welcome back/ })

    const summary = screen.getByLabelText('Summary')
    // sample data: 1 upcoming, 1 completed, 1 active medicine, 2 records
    const countFor = (label) => within(within(summary).getByText(label).closest('.dash-stat')).getByText(/^\d+$/)
    expect(countFor('Upcoming')).toHaveTextContent('1')
    expect(countFor('Completed')).toHaveTextContent('1')
    expect(countFor('Active Meds')).toHaveTextContent('1')
    expect(countFor('Records')).toHaveTextContent('2')
  })

  // --------------------------------------------------------- Load errors
  it('shows an error banner when dashboard data cannot be loaded, and recovers on Retry', async () => {
    const user = userEvent.setup()
    installFakeApi(db, { failing: { 'GET /patient': true } })
    renderAt('/dashboard')

    expect(await screen.findByText('Unable to load dashboard data')).toBeInTheDocument()

    installFakeApi(db) // server is back
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('heading', { name: /Welcome back, Rajesh/ })).toBeInTheDocument()
  })

  // -------------------------------------------------------- Appointments
  describe('appointments section', () => {
    it('lists every appointment with doctor, details and status', async () => {
      installFakeApi(db)
      renderAt('/dashboard')

      const section = (await screen.findByRole('heading', { name: 'My Appointments' })).closest('section')
      expect(within(section).getByText('Dr. Sarah Johnson')).toBeInTheDocument()
      expect(within(section).getByText(/Cardiologist · 2099-01-25, 10:00 AM/)).toBeInTheDocument()
      expect(within(section).getByText('Dr. Priya Patel')).toBeInTheDocument()
      expect(within(section).getByText('Upcoming')).toBeInTheDocument()
      expect(within(section).getByText('Completed')).toBeInTheDocument()
    })

    it('offers Cancel only for UPCOMING appointments', async () => {
      installFakeApi(db)
      renderAt('/dashboard')

      const section = (await screen.findByRole('heading', { name: 'My Appointments' })).closest('section')
      expect(within(section).getAllByRole('button', { name: 'Cancel' })).toHaveLength(1)
    })

    it('cancels (DELETEs) an appointment and removes it from the list', async () => {
      const user = userEvent.setup()
      const fetchMock = installFakeApi(db)
      renderAt('/dashboard')

      const item = (await screen.findByText('Dr. Sarah Johnson')).closest('li')
      await user.click(within(item).getByRole('button', { name: 'Cancel' }))

      expect(await screen.findByText('Appointment cancelled and removed.')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Sarah Johnson')).not.toBeInTheDocument()
      expect(requestsMade(fetchMock).some(r => r.method === 'DELETE' && r.path === '/appointments/1')).toBe(true)
      expect(db.appointments.map(a => a.id)).toEqual([2])
    })

    it('shows an error and keeps the appointment when cancelling fails', async () => {
      const user = userEvent.setup()
      installFakeApi(db, { failing: { 'DELETE /appointments': true } })
      renderAt('/dashboard')

      const item = (await screen.findByText('Dr. Sarah Johnson')).closest('li')
      await user.click(within(item).getByRole('button', { name: 'Cancel' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(/API Error \(500\)/)
      expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument()
    })

    it('shows the empty state when there are no appointments', async () => {
      db.appointments = []
      installFakeApi(db)
      renderAt('/dashboard')
      expect(await screen.findByText('No appointments yet')).toBeInTheDocument()
    })

    it('shows an error banner when appointments cannot be loaded', async () => {
      installFakeApi(db, { failing: { 'GET /appointments': true } })
      renderAt('/dashboard')
      expect(await screen.findByText('Could not load appointments')).toBeInTheDocument()
    })
  })

  // ------------------------------------------------------- Prescriptions
  describe('prescriptions section', () => {
    it('lists prescriptions with a progress bar', async () => {
      installFakeApi(db)
      renderAt('/dashboard')

      expect(await screen.findByText('Amlodipine 5mg')).toBeInTheDocument()
      expect(screen.getByText('Metformin 500mg')).toBeInTheDocument()
      expect(screen.getByRole('progressbar', { name: 'Amlodipine 5mg course progress' }))
        .toHaveAttribute('aria-valuenow', '65')
    })

    it('offers a refill button only for ACTIVE prescriptions', async () => {
      installFakeApi(db)
      renderAt('/dashboard')
      await screen.findByText('Amlodipine 5mg')
      expect(screen.getAllByRole('button', { name: 'Request Refill' })).toHaveLength(1)
    })

    it('requests a refill (PATCH) and then disables the button', async () => {
      const user = userEvent.setup()
      const fetchMock = installFakeApi(db)
      renderAt('/dashboard')

      await user.click(await screen.findByRole('button', { name: 'Request Refill' }))

      expect(await screen.findByText('Refill request submitted for Amlodipine 5mg.')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Refill Requested/ })).toBeDisabled()
      const patch = requestsMade(fetchMock).find(r => r.method === 'PATCH' && r.path === '/prescriptions/1')
      expect(patch.body).toEqual({ refillRequested: true })
    })

    it('shows an error when the refill request fails', async () => {
      const user = userEvent.setup()
      installFakeApi(db, { failing: { 'PATCH /prescriptions': true } })
      renderAt('/dashboard')

      await user.click(await screen.findByRole('button', { name: 'Request Refill' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/API Error \(500\)/)
    })

    it('shows the empty state when there are no prescriptions', async () => {
      db.prescriptions = []
      installFakeApi(db)
      renderAt('/dashboard')
      expect(await screen.findByText('No prescriptions available')).toBeInTheDocument()
    })
  })

  // ------------------------------------------------------------- Records
  describe('medical records section', () => {
    it('lists records with type, date, doctor and result', async () => {
      installFakeApi(db)
      renderAt('/dashboard')

      const section = (await screen.findByRole('heading', { name: 'Medical Records' })).closest('section')
      expect(within(section).getByText('ECG Report')).toBeInTheDocument()
      expect(within(section).getByText(/Diagnostic · 2026-07-15 · Dr\. Sarah Johnson/)).toBeInTheDocument()
      expect(within(section).getByText('Normal sinus rhythm')).toBeInTheDocument()
      expect(within(section).getByText('Blood Test - CBC')).toBeInTheDocument()
    })

    it('shows the empty state when there are no records', async () => {
      db.medicalRecords = []
      installFakeApi(db)
      renderAt('/dashboard')
      expect(await screen.findByText('No medical records found')).toBeInTheDocument()
    })
  })

  // ------------------------------------------------------------- Routing
  it('has no nested dashboard routes any more - /dashboard/records is a 404', async () => {
    installFakeApi(db)
    renderAt('/dashboard/records')
    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
  })
})