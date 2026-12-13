
import { createSlice } from '@reduxjs/toolkit'

const loadAppointments = () => {
  try {
    const savedAppointments = localStorage.getItem('appointments')
    return savedAppointments ? JSON.parse(savedAppointments) : []
  } catch (error) {
    console.error('Failed to load appointments:', error)
    return []
  }
}

const saveAppointments = (appointments) => {
  try {
    localStorage.setItem(
      'appointments',
      JSON.stringify(appointments)
    )
  } catch (error) {
    console.error('Failed to save appointments:', error)
  }
}

const appointmentSlice = createSlice({
  name: 'appointments',

  initialState: loadAppointments(),

  reducers: {
    addAppointment: (state, action) => {
      state.push(action.payload)
      saveAppointments(state)
    },

    deleteAppointment: (state, action) => {
      const updatedAppointments = state.filter(
        (appointment) => appointment.id !== action.payload
      )

      saveAppointments(updatedAppointments)

      return updatedAppointments
    },

    clearAppointments: () => {
      saveAppointments([])
      return []
    },
  },
})

export const {
  addAppointment,
  deleteAppointment,
  clearAppointments,
} = appointmentSlice.actions

export default appointmentSlice.reducer
