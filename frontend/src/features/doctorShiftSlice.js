import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import createApiClient from "../apiClient";

// Async thunk to fetch doctor shifts from the API
export const fetchDoctorShifts = createAsyncThunk(
	"doctorShifts/fetchDoctorShifts",
	async () => {
		const apiClient = createApiClient();
		const response = await apiClient.get("/doctor-shifts");
		return response.data;
	}
);

const doctorShiftSlice = createSlice({
	name: "doctorShifts",
	initialState: {
		doctorShifts: [],
		loading: false,
		error: null,
	},
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(fetchDoctorShifts.pending, (state) => {
				state.loading = true;
			})
			.addCase(fetchDoctorShifts.fulfilled, (state, action) => {
				state.loading = false;
				state.doctorShifts = action.payload;
			})
			.addCase(fetchDoctorShifts.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message;
			});
	},
});

export default doctorShiftSlice.reducer;
