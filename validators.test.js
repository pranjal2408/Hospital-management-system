import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  validateAppointmentForm,
  validateContactForm,
  validateMedicalRecordForm,
  getTodayDateString,
  formatDateBadge,
  computeDashboardStats,
} from '../utils/validators'

// A form that passes every rule. Each test below breaks exactly one field.
const validAppointment = () => ({
  patientName: 'Rajesh Kumar',
  age: '34',
  gender: 'Male',
  phone: '+1 555-234-5678',
  email: 'rajesh@example.com',
  doctor: 'Dr. Sarah Johnson',
  date: getTodayDateString(),
  time: '10:00 AM',
})

describe('validateAppointmentForm', () => {
  it('accepts a fully valid form', () => {
    expect(validateAppointmentForm(validAppointment())).toEqual({})
  })

  it('reports an error for every required field when the form is empty', () => {
    const errors = validateAppointmentForm({})
    expect(Object.keys(errors).sort()).toEqual(
      ['age', 'date', 'doctor', 'gender', 'patientName', 'phone', 'time']
    )
  })

  it('treats the email as optional but validates it when present', () => {
    expect(validateAppointmentForm({ ...validAppointment(), email: '' })).toEqual({})
    expect(validateAppointmentForm({ ...validAppointment(), email: 'bad-email' }).email)
      .toBe('Please enter a valid email address')
  })

  it('rejects names that are blank or shorter than 2 characters', () => {
    expect(validateAppointmentForm({ ...validAppointment(), patientName: '   ' }).patientName)
      .toBe('Patient name is required')
    expect(validateAppointmentForm({ ...validAppointment(), patientName: 'A' }).patientName)
      .toBe('Patient name must be at least 2 characters')
  })

  it.each(['0', '121', '-5', 'abc', ''])('rejects invalid age "%s"', (age) => {
    expect(validateAppointmentForm({ ...validAppointment(), age }).age).toBeDefined()
  })

  it.each(['1', '120'])('accepts boundary age %s', (age) => {
    expect(validateAppointmentForm({ ...validAppointment(), age }).age).toBeUndefined()
  })

  it('rejects phone numbers with letters or that are too short', () => {
    expect(validateAppointmentForm({ ...validAppointment(), phone: 'abcdefgh' }).phone).toBeDefined()
    expect(validateAppointmentForm({ ...validAppointment(), phone: '123' }).phone).toBeDefined()
  })

  it('rejects past dates but allows today', () => {
    expect(validateAppointmentForm({ ...validAppointment(), date: '2000-01-01' }).date)
      .toBe('Appointment date cannot be in the past')
    expect(validateAppointmentForm({ ...validAppointment(), date: getTodayDateString() }).date)
      .toBeUndefined()
  })
})

describe('validateContactForm', () => {
  const valid = {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    subject: 'general',
    message: 'I would like to know the cardiology timings.',
  }

  it('accepts valid input', () => {
    expect(validateContactForm(valid)).toEqual({})
  })

  it('flags all four fields when they are invalid', () => {
    const errors = validateContactForm({ name: 'A', email: 'nope', subject: '', message: 'short' })
    expect(Object.keys(errors).sort()).toEqual(['email', 'message', 'name', 'subject'])
  })

  it('requires a message of at least 10 characters', () => {
    expect(validateContactForm({ ...valid, message: '123456789' }).message).toBeDefined()
    expect(validateContactForm({ ...valid, message: '1234567890' }).message).toBeUndefined()
  })
})

describe('validateMedicalRecordForm', () => {
  const valid = {
    title: 'Lipid Profile',
    type: 'Lab Report',
    date: '2026-06-10',
    result: 'Normal',
    doctor: 'Dr. Sarah Johnson',
  }

  it('accepts a complete record', () => {
    expect(validateMedicalRecordForm(valid)).toEqual({})
  })

  it('requires title, type, date, result and doctor', () => {
    const errors = validateMedicalRecordForm({})
    expect(Object.keys(errors).sort()).toEqual(['date', 'doctor', 'result', 'title', 'type'])
  })

  it('treats whitespace-only text as empty', () => {
    const errors = validateMedicalRecordForm({ ...valid, title: '   ', doctor: '  ' })
    expect(errors.title).toBeDefined()
    expect(errors.doctor).toBeDefined()
  })
})

describe('getTodayDateString', () => {
  afterEach(() => vi.useRealTimers())

  it('returns the local date as zero-padded YYYY-MM-DD', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 0, 5, 12, 0, 0)) // 5 Jan 2027, local time
    expect(getTodayDateString()).toBe('2027-01-05')
  })
})

describe('formatDateBadge', () => {
  it('splits an ISO date into day and upper-case short month', () => {
    expect(formatDateBadge('2027-02-02')).toEqual({ day: '02', month: 'FEB' })
  })

  it('returns placeholders for missing or invalid dates', () => {
    expect(formatDateBadge(undefined)).toEqual({ day: '--', month: '---' })
    expect(formatDateBadge('not-a-date')).toEqual({ day: '--', month: '---' })
  })
})

describe('computeDashboardStats', () => {
  it('counts appointments by status, medicines by status and records', () => {
    const stats = computeDashboardStats(
      [{ status: 'Upcoming' }, { status: 'Upcoming' }, { status: 'Completed' }, { status: 'Cancelled' }],
      [{ status: 'Active' }, { status: 'Active' }, { status: 'Completed' }],
      [{}, {}, {}]
    )
    expect(stats).toEqual({
      upcoming: 2,
      completed: 1,
      cancelled: 1,
      totalAppointments: 4,
      activeMeds: 2,
      completedMeds: 1,
      totalRecords: 3,
    })
  })

  it('defaults a missing status to Upcoming', () => {
    expect(computeDashboardStats([{ id: 1 }]).upcoming).toBe(1)
  })

  it('returns zeros when called with no data', () => {
    expect(computeDashboardStats()).toEqual({
      upcoming: 0,
      completed: 0,
      cancelled: 0,
      totalAppointments: 0,
      activeMeds: 0,
      completedMeds: 0,
      totalRecords: 0,
    })
  })
})
