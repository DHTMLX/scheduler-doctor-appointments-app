import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import createApiClient from '../apiClient';

const apiClient = createApiClient();

export const fetchClients = createAsyncThunk(
  'clients/fetchClients',
  async ({ page = 1, page_size = 10, query = '' }, thunkAPI) => {
    try {
      const res = await apiClient.get(
        `clients?page=${page}&page_size=${page_size}&query=${query}`
      );
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Failed to fetch clients'
      );
    }
  }
);

export const fetchClientById = createAsyncThunk(
  'clients/fetchClientById',
  async (id, thunkAPI) => {
    try {
      const res = await apiClient.get(`clients/${id}`);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Failed to fetch client by id'
      );
    }
  }
);

export const createClient = createAsyncThunk(
  'clients/createClient',
  async (clientData, thunkAPI) => {
    try {
      const res = await apiClient.post('clients', clientData);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message?.errors[0]?.message ||
          'Failed to create client'
      );
    }
  }
);

export const updateClient = createAsyncThunk(
  'clients/updateClient',
  async ({ id, clientData }, thunkAPI) => {
    try {
      const res = await apiClient.put(`clients/${id}`, clientData);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message?.errors[0]?.message ||
          'Failed to update client'
      );
    }
  }
);

export const deleteClient = createAsyncThunk(
  'clients/deleteClient',
  async (id, thunkAPI) => {
    try {
      await apiClient.delete(`clients/${id}`);
      return { id };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message?.errors[0]?.message ||
          'Failed to delete client'
      );
    }
  }
);

const clientSlice = createSlice({
  name: 'clients',
  initialState: {
    clients: [],
    page: 1,
    page_size: 10,
    total: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchClients.pending, state => {
        state.loading = true;
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.loading = false;
        state.clients = action.payload.clients;
        state.page = action.payload.page;
        state.page_size = action.payload.page_size;
        state.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createClient.fulfilled, (state, action) => {
        state.clients.push(action.payload.client);
        state.total += 1;
      })
      .addCase(updateClient.fulfilled, (state, action) => {
        state.clients = state.clients.map(existingClient =>
          existingClient.id === action.payload.client.id
            ? action.payload.client
            : existingClient
        );
      })
      .addCase(deleteClient.fulfilled, (state, action) => {
        state.clients = state.clients.filter(
          client => client.id !== action.payload.id
        );
        state.total -= 1;
      });
  },
});

export default clientSlice.reducer;
