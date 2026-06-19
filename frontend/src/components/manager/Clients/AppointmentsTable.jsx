import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointments } from '../../../features/appointmentSlice';
import { formatDateToStr, formatTime } from '../../../utils/helpers';

export default function AppointmentsTable({ clientAppointments }) {
  const { settings } = useSelector(state => state.settings);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchAppointments());
  }, [dispatch]);

  const getAppointmentTimeStr = start_datetime => {
    const startHours = new Date(start_datetime).getHours();
    const startMin = new Date(start_datetime).getMinutes();

    return `${formatTime(startHours, startMin, settings[0])}`;
  };

  return clientAppointments.length ? (
    <table className="h-52 w-full border-collapse border">
      <thead>
        <tr className="bg-[var(--color-base-100)]">
          <th className="border px-2 py-1">Date</th>
          <th className="border px-2 py-1">Doctor</th>
          <th className="border px-2 py-1">Subject</th>
          <th className="border px-2 py-1">Status</th>
        </tr>
      </thead>
      {clientAppointments.length && (
        <tbody className="h-52 overflow-auto">
          {clientAppointments.map(appointment => (
            <tr key={appointment.id}>
              <td className="border px-2 py-2">
                {`${formatDateToStr(appointment.start_datetime)}, ${getAppointmentTimeStr(appointment.start_datetime).toLowerCase()}`}
              </td>
              <td className="border px-2 py-1">{appointment.name}</td>
              <td className="border px-2 py-1">{appointment.notes}</td>
              <td className="border px-2 py-1">
                <span
                  className={`rounded px-2 py-1 text-xs ${
                    appointment.status === 'scheduled'
                      ? 'bg-[var(--appointment-scheduled-bg-color)] text-[var(--appointment-scheduled-text-color)]'
                      : appointment.status === 'canceled'
                        ? 'bg-[var(--appointment-canceled-bg-color)] text-[var(--appointment-canceled-text-color)]'
                        : 'bg-[var(--appointment-completed-bg-color)] text-[var(--appointment-completed-text-color)]'
                  }`}
                >
                  {appointment.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      )}
    </table>
  ) : (
    <p>No appointments found.</p>
  );
}
