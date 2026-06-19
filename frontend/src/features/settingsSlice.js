import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import createApiClient from "../apiClient";

// Async thunk to fetch settings from the API
export const fetchSettings = createAsyncThunk(
	"settings/fetchSettings",
	async () => {
		const apiClient = createApiClient();
		const response = await apiClient.get("/settings");
		return response.data;
	}
);

export const updateSettingsInDB = createAsyncThunk(
	"settings/updateSettingsInDB",
	async (settings, { rejectWithValue }) => {
		try {
			const apiClient = createApiClient();
			const response = await apiClient.put(
				`/settings/${settings.id}`,
				settings
			);
			return response.data.setting;
		} catch (error) {
			console.error("Error updating settings:", error);
			return rejectWithValue(
				error.response ? error.response.data : "An error occurred"
			);
		}
	}
);
const settingsSlice = createSlice({
	name: "settings",
	initialState: {
		settings: [],
		loading: false,
		error: null,
	},
	reducers: {
		updateSetting: (state, action) => {
			const index = state.settings.findIndex(
				(setting) => setting.id == action.payload.id
			);
			if (index !== -1) {
				state.settings[index] = action.payload;
			}
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchSettings.pending, (state) => {
				state.loading = true;
			})
			.addCase(fetchSettings.fulfilled, (state, action) => {
				state.loading = false;
				state.settings = action.payload;
			})
			.addCase(fetchSettings.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message;
			})
			.addCase(updateSettingsInDB.pending, (state) => {
				state.loading = true;
			})
			.addCase(updateSettingsInDB.fulfilled, (state, action) => {
				state.loading = false;
				const index = state.settings.findIndex(
					(setting) => setting.id == action.payload.id
				);
				if (index !== -1) {
					state.settings[index] = action.payload;
				}
			})
			.addCase(updateSettingsInDB.rejected, (state, action) => {
				state.loading = false;
				state.error = action.error.message;
			});
	},
});

export const { updateSetting } = settingsSlice.actions;

export default settingsSlice.reducer;
