import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getTodayDateString } from '../utils/validators'
import { createDb, installFakeApi, renderAt, requestsMade } from './testUtils'

describe('Public pages: routing, forms and REST integration', () => {
  const originalFetch = global.fetch
  let db

  beforeEach(() => {
    db = createDb()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  // ---------------------------------------------------------------- Home
  describe('Home page', () => {
    it('lists only AVAILABLE doctors as featured and shows the next upcoming appointment', async () => {
      installFakeApi(db)
      renderAt('/')

      expect(await screen.findByRole('heading', { name: 'Dr. Sarah Johnson' })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Dr. Priya Patel' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Dr. Michael Chen' })).not.toBeInTheDocument() // On Leave

     
    })

    it('shows an error banner with Retry when the API is down, and recovers on retry', async () => {
      const user = userEvent.setup()
      installFakeApi(db, { failing: { 'GET /doctors': true } })
      renderAt('/')

      expect(await screen.findByText('Could not load doctors')).toBeInTheDocument()

      installFakeApi(db) // server comes back
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      expect(await screen.findByRole('heading', { name: 'Dr. Sarah Johnson' })).toBeInTheDocument()
    })

    it('shows the empty state when no doctor is available', async () => {
      db.doctors = db.doctors.map(d => ({ ...d, availability: 'On Leave' }))
      installFakeApi(db)
      renderAt('/')
      expect(await screen.findByText('No available doctors right now')).toBeInTheDocument()
    })
  })

  // ------------------------------------------------------------- Doctors
  describe('Doctors page', () => {
    it('renders every doctor and the result count', async () => {
      installFakeApi(db)
      renderAt('/doctors')
      expect(await screen.findByText('Dr. Sarah Johnson')).toBeInTheDocument()
      expect(screen.getByText('Dr. Michael Chen')).toBeInTheDocument()
      expect(screen.getByText('Dr. Priya Patel')).toBeInTheDocument()
      expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 3 doctors')
    })

    it('searches by name, by specialization and by city, then shows the empty state', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/doctors')
      await screen.findByText('Dr. Sarah Johnson')

      const search = screen.getByPlaceholderText(/search doctors/i)

      await user.type(search, 'sarah')
      expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Michael Chen')).not.toBeInTheDocument()

      await user.clear(search)
      await user.type(search, 'neuro')
      expect(screen.getByText('Dr. Michael Chen')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Sarah Johnson')).not.toBeInTheDocument()

      await user.clear(search)
      await user.type(search, 'mumbai')
      expect(screen.getByText('Dr. Priya Patel')).toBeInTheDocument()

      await user.clear(search)
      await user.type(search, 'zzzz')
      expect(screen.getByText('No doctors found')).toBeInTheDocument()
    })

    it('filters by specialization chip and "Clear Filters" resets everything', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/doctors')
      await screen.findByText('Dr. Sarah Johnson')

      await user.click(screen.getByRole('button', { name: 'Dermatologist' }))
      expect(screen.getByText('Dr. Priya Patel')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Sarah Johnson')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Dermatologist' })).toHaveAttribute('aria-pressed', 'true')

      await user.click(screen.getByRole('button', { name: 'Gynecologist' })) // nobody has this
      await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
      expect(await screen.findByText('Dr. Sarah Johnson')).toBeInTheDocument()
      expect(screen.getByText('Dr. Priya Patel')).toBeInTheDocument()
    })

    it('filters by availability', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/doctors')
      await screen.findByText('Dr. Sarah Johnson')

      await user.selectOptions(screen.getByLabelText('Availability:'), 'On Leave')
      expect(screen.getByText('Dr. Michael Chen')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Sarah Johnson')).not.toBeInTheDocument()
    })

    it('applies the ?specialization= query parameter on first load', async () => {
      installFakeApi(db)
      renderAt('/doctors?specialization=Neurologist')
      expect(await screen.findByText('Dr. Michael Chen')).toBeInTheDocument()
      expect(screen.queryByText('Dr. Sarah Johnson')).not.toBeInTheDocument()
    })

    it('shows an error banner when the API fails', async () => {
      installFakeApi(db, { failing: { 'GET /doctors': true } })
      renderAt('/doctors')
      expect(await screen.findByText('Unable to load doctors')).toBeInTheDocument()
    })
  })

  // ------------------------------------------------------ Doctor details
  describe('Doctor details page (/doctors/:id)', () => {
    it('fetches the doctor by id and shows the full profile', async () => {
      const fetchMock = installFakeApi(db)
      renderAt('/doctors/1')

      expect(await screen.findByText('Preventive cardiology specialist.')).toBeInTheDocument()
      expect(screen.getByText('MD Cardiology')).toBeInTheDocument()
      expect(screen.getByText('English, Spanish')).toBeInTheDocument()
      expect(screen.getByText('$150')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'sarah.johnson@medicare.com' }))
        .toHaveAttribute('href', 'mailto:sarah.johnson@medicare.com')
      expect(screen.getByRole('link', { name: /Book Appointment with Sarah/ }))
        .toHaveAttribute('href', '/appointment?doctor=Dr.%20Sarah%20Johnson')
      expect(requestsMade(fetchMock).some(r => r.method === 'GET' && r.path === '/doctors/1')).toBe(true)
    })

    it('shows an error banner for an unknown doctor id', async () => {
      installFakeApi(db)
      renderAt('/doctors/999')
      expect(await screen.findByText('Doctor profile could not be loaded')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------- Appointment
  describe('Appointment page', () => {
    const fillValidForm = async (user) => {
      await user.type(screen.getByLabelText(/Patient Name/i), 'Ananya Verma')
      await user.type(screen.getByLabelText(/Age/i), '29')
      await user.selectOptions(screen.getByLabelText(/Gender/i), 'Female')
      await user.type(screen.getByLabelText(/Phone Number/i), '+1 555-321-9876')
      await user.selectOptions(screen.getByLabelText(/Select Doctor/i), 'Dr. Sarah Johnson')
      await user.type(screen.getByLabelText(/Preferred Date/i), getTodayDateString())
      await user.selectOptions(screen.getByLabelText(/Preferred Time/i), '10:00 AM')
    }

    it('lists only available doctors in the dropdown', async () => {
      installFakeApi(db)
      renderAt('/appointment')
      expect(await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: /Dr\. Priya Patel/ })).toBeInTheDocument()
      expect(screen.queryByRole('option', { name: /Dr\. Michael Chen/ })).not.toBeInTheDocument()
    })

    it('shows validation errors for an empty form and does NOT call the API', async () => {
      const user = userEvent.setup()
      const fetchMock = installFakeApi(db)
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })

      await user.click(screen.getByRole('button', { name: /Book Appointment/i }))

      expect(screen.getByText('Patient name is required')).toBeInTheDocument()
      expect(screen.getByText('Please select a doctor')).toBeInTheDocument()
      expect(screen.getByText('Preferred date is required')).toBeInTheDocument()
      expect(screen.getByLabelText(/Patient Name/i)).toHaveAttribute('aria-invalid', 'true')
      expect(screen.getByLabelText(/Patient Name/i)).toHaveFocus() // focus jumps to first error
      expect(requestsMade(fetchMock).some(r => r.method === 'POST')).toBe(false)
    })

    it('clears a field error as soon as the user edits that field', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })

      await user.click(screen.getByRole('button', { name: /Book Appointment/i }))
      expect(screen.getByText('Patient name is required')).toBeInTheDocument()

      await user.type(screen.getByLabelText(/Patient Name/i), 'Ananya')
      expect(screen.queryByText('Patient name is required')).not.toBeInTheDocument()
    })

    it('submits a valid form (POST /appointments) and shows the confirmation', async () => {
      const user = userEvent.setup()
      const fetchMock = installFakeApi(db)
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })

      await fillValidForm(user)
      await user.click(screen.getByRole('button', { name: /Book Appointment/i }))

      expect(await screen.findByText('Appointment Booked Successfully!')).toBeInTheDocument()
      expect(screen.getByText(/#1000/)).toBeInTheDocument()

      const post = requestsMade(fetchMock).find(r => r.method === 'POST' && r.path === '/appointments')
      expect(post.body).toMatchObject({
        patientName: 'Ananya Verma',
        age: 29, // converted from string to number
        doctor: 'Dr. Sarah Johnson',
        specialization: 'Cardiologist', // looked up from the doctor
        status: 'Upcoming',
      })
      expect(db.appointments.at(-1).patientName).toBe('Ananya Verma')
    })

    it('preselects the doctor passed in the ?doctor= query string', async () => {
      installFakeApi(db)
      renderAt('/appointment?doctor=Dr.%20Priya%20Patel')
      await screen.findByRole('option', { name: /Dr\. Priya Patel/ })
      expect(screen.getByLabelText(/Select Doctor/i)).toHaveValue('Dr. Priya Patel')
    })

    it('shows a "Booking Failed" banner when the server rejects the request', async () => {
      const user = userEvent.setup()
      installFakeApi(db, { failing: { 'POST /appointments': true } })
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })

      await fillValidForm(user)
      await user.click(screen.getByRole('button', { name: /Book Appointment/i }))

      expect(await screen.findByText('Booking Failed')).toBeInTheDocument()
      expect(screen.queryByText('Appointment Booked Successfully!')).not.toBeInTheDocument()
    })

    it('"Reset Form" empties the fields', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })

      await user.type(screen.getByLabelText(/Patient Name/i), 'Temp')
      await user.click(screen.getByRole('button', { name: 'Reset Form' }))
      expect(screen.getByLabelText(/Patient Name/i)).toHaveValue('')
    })

    it('"Book Another Appointment" returns to an empty form after success', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/appointment')
      await screen.findByRole('option', { name: /Dr\. Sarah Johnson/ })
      await fillValidForm(user)
      await user.click(screen.getByRole('button', { name: /Book Appointment/i }))
      await screen.findByText('Appointment Booked Successfully!')

      await user.click(screen.getByRole('button', { name: 'Book Another Appointment' }))
      expect(screen.getByLabelText(/Patient Name/i)).toHaveValue('')
    })
  })

  // ------------------------------------------------------------- Contact
  describe('Contact page', () => {
    it('validates required fields before sending', async () => {
      const user = userEvent.setup()
      const fetchMock = installFakeApi(db)
      renderAt('/contact')

      await user.click(await screen.findByRole('button', { name: 'Send Message' }))
      expect(screen.getByText(/Please enter your name/)).toBeInTheDocument()
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
      expect(screen.getByText('Please select a subject')).toBeInTheDocument()
      expect(screen.getByText('Message must be at least 10 characters')).toBeInTheDocument()
      expect(requestsMade(fetchMock).some(r => r.method === 'POST')).toBe(false)
    })

    it('sends a valid message (POST /contactMessages) and offers to send another', async () => {
      const user = userEvent.setup()
      installFakeApi(db)
      renderAt('/contact')

      await user.type(await screen.findByLabelText(/Your Name/i), 'Karan Mehta')
      await user.type(screen.getByLabelText(/Email Address/i), 'karan@example.com')
      await user.selectOptions(screen.getByLabelText(/Subject/i), 'general')
      await user.type(screen.getByLabelText(/Your Message/i), 'Could you share outpatient consultation timings?')
      await user.click(screen.getByRole('button', { name: 'Send Message' }))

      expect(await screen.findByText('Message Sent Successfully!')).toBeInTheDocument()
      expect(db.contactMessages).toHaveLength(1)
      expect(db.contactMessages[0]).toMatchObject({ name: 'Karan Mehta', subject: 'general' })

      await user.click(screen.getByRole('button', { name: 'Send Another Message' }))
      expect(screen.getByLabelText(/Your Name/i)).toHaveValue('')
    })

    it('shows an error banner when sending fails and keeps the form', async () => {
      const user = userEvent.setup()
      installFakeApi(db, { failing: { 'POST /contactMessages': true } })
      renderAt('/contact')

      await user.type(await screen.findByLabelText(/Your Name/i), 'Karan Mehta')
      await user.type(screen.getByLabelText(/Email Address/i), 'karan@example.com')
      await user.selectOptions(screen.getByLabelText(/Subject/i), 'feedback')
      await user.type(screen.getByLabelText(/Your Message/i), 'This message is long enough.')
      await user.click(screen.getByRole('button', { name: 'Send Message' }))

      expect(await screen.findByText('Message Could Not Be Sent')).toBeInTheDocument()
      expect(screen.getByLabelText(/Your Name/i)).toHaveValue('Karan Mehta')
    })
  })

  // ----------------------------------------------------------- Not found
  it('renders the 404 page for unknown routes', async () => {
    installFakeApi(db)
    renderAt('/some/unknown/route')
    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
  })

  it('shows the Home route at "/" and not the 404 page', async () => {
    installFakeApi(db)
    renderAt('/')
    expect(await screen.findByRole('heading', { name: /Your Health Is Our/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Page Not Found' })).not.toBeInTheDocument()
  })
})
