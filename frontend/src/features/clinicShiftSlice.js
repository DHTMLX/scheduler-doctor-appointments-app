import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import createApiClient from "../apiClient";

// Async thunk to fetch clinic shifts from the API
export const fetchClinicShifts = createAsyncThunk(
	"clinicShifts/fetchClinicShifts",
	async () => {
		const apiClient = createApiClient();
		const response = await apiClient.get("/clinic-shifts");
		return response.data;
	}
);

const clinicShiftSlice = createSlice({
	name: "clinicShifts",
	initialState: {
		clinicShifts: [],
		loading: false,
		error: null,
	},
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(fetchClinicShifts.pending, (state) => {
				state.loading = true;
			})
			.addCase(fetchClinicShifts.fulfilled, (state, action) => {
				state.loading = false;
				state.clinicShifts = action.payload;
			})
			.addCase(fetchClinicShifts.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message;
			});
	},
});

export default clinicShiftSlice.reducer;
