import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  clientCreateSchema,
  clientEditSchema,
} from '../../../model/clientSchema';
import { IoCloseOutline } from 'react-icons/io5';
import { useEffect, useRef, useState } from 'react';
import AppointmentsTable from './AppointmentsTable';
import { FiEdit2 } from 'react-icons/fi';
import Pagination from './Pagination';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import InputField from '../../common/InputField';
import PasswordField from '../../common/PasswordField';

const defaultValues = {
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  date_of_birth: '',
  address: '',
};

const ClientModal = function ({
  isOpen,
  onClose,
  mode = 'view', // 'view' | 'edit' | 'create'
  setModalMode,
  client,
  onSave,
}) {
  const modalRef = useRef(null);
  const navigate = useNavigate();
  const schema = mode === 'create' ? clientCreateSchema : clientEditSchema;

  const { appointments } = useSelector(state => state.appointments);
  const clientAppointments = client
    ? appointments.filter(appointment => appointment.user_id === client.id)
    : [];

  const [page, setPage] = useState(1);
  const [page_size, setPageSize] = useState(5);
  const [total, setTotal] = useState(clientAppointments.length);

  const slicedAppointments = clientAppointments.slice(
    (page - 1) * page_size,
    page * page_size
  );
  const isDemoClient = client?.id === 1;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting, dirtyFields },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues,
  });

  const closeModal = () => {
    document.body.style.overflow = 'auto';
    onClose();
  };

  const resetFormValues = newValues => {
    const formValues = {
      first_name: newValues.first_name || '',
      last_name: newValues.last_name || '',
      email: newValues.email || '',
      phone_number: newValues.phone_number || '',
      date_of_birth: newValues.date_of_birth || '',
      address: newValues.address || '',
    };

    reset(formValues);
  };

  useEffect(() => {
    if (client) {
      resetFormValues(client);
    } else {
      resetFormValues(defaultValues);
    }

    const closeClientModal = e => {
      if (!modalRef.current) return;
      if (!modalRef.current.contains(e.target)) {
        closeModal();
      }
    };
    document.addEventListener('mousedown', closeClientModal);

    return () => document.removeEventListener('mousedown', closeClientModal);
  }, [client, reset]);

  useEffect(() => {
    setTotal(clientAppointments.length);
  }, [appointments]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isReadonlyMode = mode === 'view';
  const hasDirtyFields = Object.keys(dirtyFields).length > 0;

  const onSubmit = data => {
    let formattedDateOfBirth = data.date_of_birth;

    if (data.date_of_birth) {
      if (typeof data.date_of_birth === 'string') {
        formattedDateOfBirth = data.date_of_birth;
      } else {
        const date = new Date(data.date_of_birth);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        formattedDateOfBirth = `${year}-${month}-${day}`;
      }
    }

    const formattedData = {
      ...data,
      date_of_birth: formattedDateOfBirth,
    };
    onSave(client, formattedData, resetFormValues);
  };

  const handlePageChange = newPage => {
    setPage(newPage);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        ref={modalRef}
        className="max-h-[90vh] w-[600px] overflow-y-auto rounded-lg bg-[var(--color-base-component)] p-6 shadow-lg"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {mode === 'create'
              ? 'New Client'
              : mode === 'edit'
                ? 'Edit client'
                : 'Client details'}
          </h2>
          <button
            onClick={closeModal}
            className="text-[var(--color-base-500)] hover:text-[var(--color-base-900)]"
          >
            <IoCloseOutline size={30} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="First name"
              name="first_name"
              placeholder="First name"
              readOnly={isReadonlyMode}
              error={errors.first_name}
              register={register}
              required={true}
            />
            <InputField
              label="Last name"
              name="last_name"
              placeholder="Last name"
              readOnly={isReadonlyMode}
              error={errors.last_name}
              register={register}
              required={true}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Phone number"
              name="phone_number"
              placeholder="Phone number"
              readOnly={isReadonlyMode}
              error={errors.phone_number}
              register={register}
              required={true}
            />
            <InputField
              label="Date of birth"
              name="date_of_birth"
              type="date"
              readOnly={isReadonlyMode}
              error={errors.date_of_birth}
              register={register}
              required={true}
            />
          </div>

          <InputField
            label="Address"
            name="address"
            placeholder="Address"
            readOnly={isReadonlyMode}
            error={errors.address}
            register={register}
          />

          <InputField
            label="Email"
            name="email"
            type="email"
            placeholder="Email"
            readOnly={isReadonlyMode || isDemoClient}
            error={errors.email}
            register={register}
            tooltip={isDemoClient && "The demo user email cannot be changed"}
          />

          {mode === 'create' && (
            <PasswordField
              label="Password"
              name="password"
              placeholder="Password"
              readOnly={isReadonlyMode}
              error={errors.password}
              register={register}
            />
          )}

          {/* Appointments */}
          {mode !== 'create' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Appointments</h3>
                <button
                  className="rounded-lg bg-[var(--color-base-100)] px-2 py-1 text-[var(--color-base-900)] transition-colors duration-200 ease-in-out hover:bg-[var(--color-base-200)]"
                  onClick={() => navigate(`/manager/bookings`)}
                >
                  View all
                </button>
              </div>
              <div className="max-h-40 overflow-auto">
                <AppointmentsTable clientAppointments={slicedAppointments} />
              </div>
              {clientAppointments.length ? (
                <Pagination
                  currentPage={page}
                  total={total}
                  pageSize={page_size}
                  onPageChange={handlePageChange}
                />
              ) : (
                ''
              )}
            </div>
          )}

          {mode !== 'view' && (
            <button
              type="submit"
              disabled={!isValid || !hasDirtyFields || isSubmitting}
              className={`w-32 rounded-lg bg-[var(--color-info)] py-2 text-white transition-colors duration-200 ease-in-out ${
                !isValid || !hasDirtyFields || isSubmitting
                  ? 'cursor-not-allowed bg-gray-400 opacity-50'
                  : 'bg-[var(--color-info)] hover:bg-[var(--color-info-hover)]'
              }`}
            >
              {isSubmitting
                ? 'Saving...'
                : mode === 'edit'
                  ? 'Save changes'
                  : 'Create client'}
            </button>
          )}

          {mode === 'view' && (
            <button
              onClick={() => setModalMode('edit')}
              className="flex w-32 items-center justify-center gap-2 rounded-lg bg-[var(--color-info)] py-2 text-white hover:bg-[var(--color-info-hover)]"
            >
              <FiEdit2 />
              Edit client
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default ClientModal;
