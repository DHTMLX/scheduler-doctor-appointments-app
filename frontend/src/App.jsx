import './App.css';
import { useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import LoginPage from './pages/LoginPage/LoginPage';
import ClientDashboard from './pages/ClientDashboard/ClientDashboard';
import ManagerDashboard from './pages/ManagerDashboard/ManagerDashboard';
import ClinicSettings from './components/manager/ClinicSettings/ClinicSettings';
import EmployeeScheduler from './components/manager/EmployeeScheduler/EmployeeScheduler';
import Bookings from './components/manager/Bookings/Bookings';
import Dashboard from './components/manager/Dashboard/Dashboard';
import NewAppointment from './components/client/NewAppointment/NewAppointment';
import MyAppointments from './components/client/MyAppointments/MyAppointments';
import PastAppointments from './components/client/PastAppointments/PastAppointments';
import { Clients } from './components/manager/Clients';
import MyProfile from './components/client/MyProfile/MyProfile';
import RequireRole from './components/auth/RequireRole';

function App() {
  const schedulerRef = useRef();
  return (
    <div className="bg-bgColor text-textColor grid min-h-screen w-full grid-cols-1 grid-rows-[60px_auto_60px] max-sm:grid-rows-[60px_auto_auto]">
      <Header />
      <main className="min-h-0 flex-1">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="client/*"
            element={
              <RequireRole role="client">
                <ClientDashboard />
              </RequireRole>
            }
          >
            <Route path="new-appointment" element={<NewAppointment />} />
            <Route path="my-appointments" element={<MyAppointments />} />
            <Route path="past-appointments" element={<PastAppointments />} />
            <Route path="my-profile" element={<MyProfile />} />
          </Route>
          <Route
            path="manager/*"
            element={
              <RequireRole role="manager">
                <ManagerDashboard ref={schedulerRef} />
              </RequireRole>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bookings" element={<Bookings ref={schedulerRef} />} />
            <Route path="employee-scheduler" element={<EmployeeScheduler />} />
            <Route path="settings" element={<ClinicSettings />} />
            <Route path="clients" element={<Clients />} />
          </Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/client"
            element={<Navigate to="/client/new-appointment" replace />}
          />
          <Route
            path="/manager"
            element={<Navigate to="/manager/dashboard" replace />}
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
