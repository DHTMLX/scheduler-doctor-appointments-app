import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import createApiClient from '../apiClient';

// Async thunk to fetch appointments from the API
export const fetchAppointments = createAsyncThunk(
  'appointments/fetchAppointments',
  async () => {
    const apiClient = createApiClient();
    const response = await apiClient.get('/appointments');
    return response.data;
  }
);

export const updateAppointmentInDB = createAsyncThunk(
  'appointments/updateAppointmentsInDB',
  async (appointments, { rejectWithValue }) => {
    try {
      const apiClient = createApiClient();
      const response = await apiClient.put(
        `/appointments/${appointments.id}`,
        appointments
      );
      return response.data.appointment;
    } catch (error) {
      console.error('Error updating appointments:', error);
      return rejectWithValue(
        error.response ? error.response.data : 'An error occurred'
      );
    }
  }
);

const appointmentSlice = createSlice({
  name: 'appointments',
  initialState: {
    appointments: [],
    loading: false,
    error: null,
  },
  reducers: {
    updateAppointment: (state, action) => {
      const index = state.appointments.findIndex(
        app => app.id == action.payload.id
      );
      if (index !== -1) {
        state.appointments[index] = action.payload;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchAppointments.pending, state => {
        state.loading = true;
      })
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.loading = false;
        state.appointments = action.payload;
      })
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateAppointmentInDB.pending, state => {
        state.loading = true;
      })
      .addCase(updateAppointmentInDB.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.appointments.findIndex(
          setting => setting.id == action.payload.id
        );
        if (index !== -1) {
          state.appointments[index] = action.payload;
        }
      })
      .addCase(updateAppointmentInDB.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});
export const { updateAppointment } = appointmentSlice.actions;
export default appointmentSlice.reducer;
