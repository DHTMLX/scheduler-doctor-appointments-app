import * as yup from 'yup';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

export const clientEditSchema = yup.object({
  first_name: yup.string().required('First name is required'),
  last_name: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email format'),
  phone_number: yup
    .string()
    .required('Phone number is required')
    .test(
      'is-valid-phone',
      'Invalid phone number. A phone number should be in E.164 format (e.g. +375255468934).',
      value => {
        if (!value) return false;
        try {
          const phoneNumber = parsePhoneNumberFromString(value);
          return phoneNumber && phoneNumber.isValid();
        } catch {
          return false;
        }
      }
    ),
  address: yup.string(),
  date_of_birth: yup
    .date()
    .nullable()
    .transform((value, originalValue) => {
      return originalValue === '' ? null : value;
    })
    .max(new Date(), 'Date of birth cannot be in the future')
    .required('Date of birth is required'),
});

export const clientCreateSchema = clientEditSchema.shape({
  password: yup
    .string()
    .test(
      'is-valid-password',
      'Invalid password. A password should be at least 8 characters long.',
      value => {
        if (!value) return true;
        try {
          return value.length >= 8;
        } catch {
          return false;
        }
      }
    ),
});
