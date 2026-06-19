import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings } from '../../../features/settingsSlice';
import { fetchClinicShifts } from '../../../features/clinicShiftSlice';
import { fetchAppointments } from '../../../features/appointmentSlice';
import { fetchDoctorShifts } from '../../../features/doctorShiftSlice';
import { createClient, fetchClients } from '../../../features/clientSlice.js';
import Minicalendar from './Minicalendar/Minicalendar';
import FilterComponent from './FilterComponent/FilterComponent';
import ClientModal from '../Clients/ClientModal.jsx';
import { useBookingScheduler } from './useBookingScheduler';
import './Bookings.css';

const Bookings = forwardRef((props, ref) => {
  const dispatch = useDispatch();
  const container = useRef(null);
  const { doctors, loadingDoctors, errorDoctors } = useSelector(
    state => state.doctors
  );
  const { appointments, loadingAppointments, errorAppointments } = useSelector(
    state => state.appointments
  );
  const { settings, loadingSettings, errorSettings } = useSelector(
    state => state.settings
  );
  const { specializations, loadingSpecializations, errorSpecializations } =
    useSelector(state => state.specializations);
  const { doctorShifts, loadingDoctorShifts, errorDoctorShifts } = useSelector(
    state => state.doctorShifts
  );
  const { clinicShifts, loadingClinicShifts, errorClinicShifts } = useSelector(
    state => state.clinicShifts
  );
  const { clients } = useSelector(state => state.clients);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    doctor: 'all',
    specialization: 'all',
  });

  const handleFilterChange = (doctorId, specializationId) => {
    setFilters({ doctor: doctorId, specialization: specializationId });
  };

  const handleCreateClient = async (client, clientData) => {
    const res = await dispatch(createClient({ ...clientData }));
    if (res.payload) {
      setIsModalOpen(false);

      const lightboxArea = document.querySelector('.dhx_cal_larea');
      if (lightboxArea) {
        const nameInput = lightboxArea.children[0]?.querySelector('input');
        const contactTextarea =
          lightboxArea.children[1]?.querySelector('textarea');
        const clearBtn =
          lightboxArea.children[0]?.querySelector('.clear_client_btn');
        const hiddenInput =
          lightboxArea.children[0]?.querySelector('.client_id_hidden');

        if (nameInput && contactTextarea && clearBtn) {
          nameInput.value = `${clientData.first_name} ${clientData.last_name}`;
          contactTextarea.value = `${clientData.phone_number} ${clientData.address}`;
          clearBtn.style.display = 'flex';

          if (hiddenInput && res.payload.id) {
            hiddenInput.value = res.payload.id;
          }
        }
      }
    }
  };

  useEffect(() => {
    dispatch(fetchSettings());
    dispatch(fetchClinicShifts());
    dispatch(fetchAppointments());
    dispatch(fetchDoctorShifts());
    dispatch(fetchClients({ query: '' }));
  }, [dispatch]);

  const scheduler = useBookingScheduler({
    containerRef: container,
    data: {
      doctors,
      appointments,
      settings,
      specializations,
      clients,
      clinicShifts,
      doctorShifts,
    },
    filters,
    dispatch,
    fetchClients,
    onCreateClient: () => setIsModalOpen(true),
  });

  // pass scheduler.addEventNow method to the create appointment button
  useImperativeHandle(
    ref,
    () => ({
      addEventNow() {
        if (scheduler) {
          scheduler.addEventNow();
        }
      },
    }),
    [scheduler]
  );

  if (
    loadingDoctors ||
    loadingAppointments ||
    loadingSettings ||
    loadingSpecializations ||
    loadingClinicShifts ||
    loadingDoctorShifts
  ) {
    return <div>Loading...</div>;
  }

  if (
    errorDoctors ||
    errorAppointments ||
    errorSettings ||
    errorSpecializations ||
    errorClinicShifts ||
    errorDoctorShifts
  ) {
    return <div>Error while fetching data</div>;
  }

  return (
    <div className="bg-bgColor text-textColor flex h-full max-sm:flex-col max-sm:items-center">
      <div>
        {scheduler.plugins && <Minicalendar scheduler={scheduler} />}
        <FilterComponent onFilterChange={handleFilterChange} />
      </div>
      <div
        ref={container}
        id="bookingScheduler"
        className="h-full w-full flex-1"
        style={{ width: '100%', height: '100%', minHeight: '500px' }}
      ></div>
      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={'create'}
        setModalMode={() => {}}
        client={null}
        onSave={handleCreateClient}
      />
    </div>
  );
});

export default Bookings;
