// Shared constants for the Bookings module.

// Default doctor assigned to a new event created outside the per-doctor
// (week_unit) view, where no doctor column is implied.
export const DEFAULT_DOCTOR_ID = 1;

// Base URL for the demo doctor avatars used in the week_unit scale.
export const AVATAR_BASE_URL =
  'https://snippet.dhtmlx.com/codebase/data/booking/01/img/';

// Appointment status options shown in the lightbox status select.
export const APPOINTMENT_STATUSES = [
  { key: 'scheduled', label: 'scheduled' },
  { key: 'completed', label: 'completed' },
  { key: 'canceled', label: 'canceled' },
];
