import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  API_BASE_URL,
  apiRequest,
  fetchDoctors,
  fetchDoctorById,
  fetchAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  createMedicalRecord,
  updatePrescription,
  createReminder,
  updateReminder,
  submitContactMessage,
} from '../services/api'

const okResponse = (data) => ({
  ok: true,
  text: async () => (data === undefined ? '' : JSON.stringify(data)),
})

describe('REST API service layer', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi.fn()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  // Helper: what URL / options did the last fetch() receive?
  const lastCall = () => {
    const [url, options] = global.fetch.mock.calls.at(-1)
    return { url, options, body: options.body ? JSON.parse(options.body) : undefined }
  }

  describe('apiRequest', () => {
    it('prefixes the base URL and sends a JSON content-type header', async () => {
      global.fetch.mockResolvedValueOnce(okResponse([]))
      await apiRequest('/doctors')
      const { url, options } = lastCall()
      expect(url).toBe(`${API_BASE_URL}/doctors`)
      expect(options.headers['Content-Type']).toBe('application/json')
    })

    it('merges custom headers with the defaults', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({}))
      await apiRequest('/x', { headers: { 'X-Test': '1' } })
      expect(lastCall().options.headers).toEqual({
        'Content-Type': 'application/json',
        'X-Test': '1',
      })
    })

    it('returns null for an empty response body (e.g. DELETE)', async () => {
      global.fetch.mockResolvedValueOnce(okResponse(undefined))
      expect(await apiRequest('/appointments/1', { method: 'DELETE' })).toBeNull()
    })

    it('throws an error containing status, method and endpoint on non-OK responses', async () => {
      global.fetch.mockResolvedValueOnce({ ok: false, status: 404, text: async () => '' })
      await expect(apiRequest('/nope', { method: 'PATCH' }))
        .rejects.toThrow('API Error (404): Failed to PATCH /nope')
    })

    it('defaults the method label to GET in the error message', async () => {
      global.fetch.mockResolvedValueOnce({ ok: false, status: 500, text: async () => '' })
      await expect(apiRequest('/doctors')).rejects.toThrow('Failed to GET /doctors')
    })

    it('lets network failures propagate', async () => {
      global.fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      await expect(apiRequest('/doctors')).rejects.toThrow('Failed to fetch')
    })
  })

  describe('doctors', () => {
    it('GET /doctors', async () => {
      const doctors = [{ id: 1, name: 'Dr. Sarah Johnson' }]
      global.fetch.mockResolvedValueOnce(okResponse(doctors))
      expect(await fetchDoctors()).toEqual(doctors)
      expect(lastCall().url).toMatch(/\/doctors$/)
    })

    it('GET /doctors/:id', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 2 }))
      await fetchDoctorById(2)
      expect(lastCall().url).toMatch(/\/doctors\/2$/)
    })
  })

  describe('appointments', () => {
    it('GET sorted by date ascending', async () => {
      global.fetch.mockResolvedValueOnce(okResponse([]))
      await fetchAppointments()
      expect(lastCall().url).toContain('/appointments?_sort=date&_order=asc')
    })

    it('POST adds a default Upcoming status and a createdAt timestamp', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 9 }))
      await createAppointment({ patientName: 'Alice', doctor: 'Dr. Sarah Johnson' })
      const { options, body } = lastCall()
      expect(options.method).toBe('POST')
      expect(body).toMatchObject({ patientName: 'Alice', status: 'Upcoming' })
      expect(new Date(body.createdAt).toString()).not.toBe('Invalid Date')
    })

    it('POST keeps an explicitly provided status', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 9 }))
      await createAppointment({ patientName: 'Alice', status: 'Completed' })
      expect(lastCall().body.status).toBe('Completed')
    })

    it('PATCH sends only the changed fields', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 1, status: 'Completed' }))
      await updateAppointment(1, { status: 'Completed' })
      const { url, options, body } = lastCall()
      expect(url).toMatch(/\/appointments\/1$/)
      expect(options.method).toBe('PATCH')
      expect(body).toEqual({ status: 'Completed' })
    })

    it('DELETE /appointments/:id', async () => {
      global.fetch.mockResolvedValueOnce(okResponse(undefined))
      await deleteAppointment(7)
      const { url, options } = lastCall()
      expect(url).toMatch(/\/appointments\/7$/)
      expect(options.method).toBe('DELETE')
    })
  })

  describe('dashboard resources', () => {
    it('POST /medicalRecords', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 1 }))
      await createMedicalRecord({ title: 'ECG' })
      const { url, options, body } = lastCall()
      expect(url).toMatch(/\/medicalRecords$/)
      expect(options.method).toBe('POST')
      expect(body).toEqual({ title: 'ECG' })
    })

    it('PATCH /prescriptions/:id', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 3 }))
      await updatePrescription(3, { refillRequested: true })
      const { url, options, body } = lastCall()
      expect(url).toMatch(/\/prescriptions\/3$/)
      expect(options.method).toBe('PATCH')
      expect(body).toEqual({ refillRequested: true })
    })

    it('POST /reminders and PATCH /reminders/:id', async () => {
      global.fetch.mockResolvedValue(okResponse({ id: 1 }))
      await createReminder({ text: 'Take pill', done: false })
      expect(lastCall().options.method).toBe('POST')
      expect(lastCall().url).toMatch(/\/reminders$/)

      await updateReminder(1, { done: true })
      expect(lastCall().options.method).toBe('PATCH')
      expect(lastCall().url).toMatch(/\/reminders\/1$/)
    })
  })

  describe('contact', () => {
    it('POST /contactMessages with a createdAt timestamp', async () => {
      global.fetch.mockResolvedValueOnce(okResponse({ id: 1 }))
      await submitContactMessage({ name: 'Karan', email: 'k@example.com' })
      const { url, options, body } = lastCall()
      expect(url).toMatch(/\/contactMessages$/)
      expect(options.method).toBe('POST')
      expect(body.name).toBe('Karan')
      expect(body.createdAt).toBeDefined()
    })

    it('propagates server errors', async () => {
      global.fetch.mockResolvedValueOnce({ ok: false, status: 500, text: async () => '' })
      await expect(submitContactMessage({ name: 'x' })).rejects.toThrow(/API Error \(500\)/)
    })
  })
})
