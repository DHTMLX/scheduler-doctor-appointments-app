import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import createApiClient from "../apiClient";

// Async thunk to fetch specializations from the API
export const fetchSpecializations = createAsyncThunk(
	"specializations/fetchSpecializations",
	async () => {
		const apiClient = createApiClient();
		const response = await apiClient.get("/specializations");
		return response.data;
	}
);

const specializationsSlice = createSlice({
	name: "specializations",
	initialState: {
		specializations: [],
		loading: false,
		error: null,
	},
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(fetchSpecializations.pending, (state) => {
				state.loading = true;
			})
			.addCase(fetchSpecializations.fulfilled, (state, action) => {
				state.loading = false;
				state.specializations = action.payload;
			})
			.addCase(fetchSpecializations.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message;
			});
	},
});

export default specializationsSlice.reducer;
