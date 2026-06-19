import { configureStore } from '@reduxjs/toolkit';
import doctorReducer from './features/doctorSlice';
import appointmentReducer from './features/appointmentSlice';
import doctorShiftReducer from './features/doctorShiftSlice';
import settingsReducer from './features/settingsSlice';
import specializationsReducer from './features/specializationsSlice';
import sidebarReducer from './features/sidebarSlice';
import clinicShiftReducer from './features/clinicShiftSlice';
import clientSliceReducer from './features/clientSlice';

const store = configureStore({
  reducer: {
    doctors: doctorReducer,
    appointments: appointmentReducer,
    doctorShifts: doctorShiftReducer,
    settings: settingsReducer,
    specializations: specializationsReducer,
    sidebar: sidebarReducer,
    clinicShifts: clinicShiftReducer,
    clients: clientSliceReducer,
  },
});

export default store;
