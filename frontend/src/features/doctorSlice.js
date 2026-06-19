import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import createApiClient from "../apiClient";

// Async thunk to fetch doctors from the API
export const fetchDoctors = createAsyncThunk(
	"doctors/fetchDoctors",
	async () => {
		const apiClient = createApiClient();
		const response = await apiClient.get("/doctors"); // Replace with your API endpoint
		return response.data; // Assuming the response data is an array of doctors
	}
);

const doctorSlice = createSlice({
	name: "doctors",
	initialState: {
		doctors: [],
		loading: false,
		error: null,
	},
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(fetchDoctors.pending, (state) => {
				state.loading = true;
			})
			.addCase(fetchDoctors.fulfilled, (state, action) => {
				state.loading = false;
				state.doctors = action.payload; // Set the fetched doctors to the state
			})
			.addCase(fetchDoctors.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message; // Capture any errors
			});
	},
});

export default doctorSlice.reducer;
