import { createSlice } from "@reduxjs/toolkit";

const sidebarSlice = createSlice({
	name: "sidebar",
	initialState: {
		isOpen: true,
	},
	reducers: {
		toggleSidebar(state) {
			state.isOpen = !state.isOpen;
		},
		collapseSidebar(state) {
			state.isOpen = false;
		},
	},
});

export const { toggleSidebar, collapseSidebar } = sidebarSlice.actions;
export default sidebarSlice.reducer;
