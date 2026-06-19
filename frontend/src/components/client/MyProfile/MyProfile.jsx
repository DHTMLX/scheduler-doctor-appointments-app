import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { clientEditSchema } from '../../../model/clientSchema';
import { useDispatch } from 'react-redux';
import { fetchClientById, updateClient } from '../../../features/clientSlice';
import InputField from '../../common/InputField';
import { Slide, toast, ToastContainer } from 'react-toastify';
import { getUserId } from '../../../auth/session';

const defaultValues = {
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  date_of_birth: '',
  address: '',
};

const MyProfile = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = getUserId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting, dirtyFields },
  } = useForm({
    resolver: yupResolver(clientEditSchema),
    mode: 'onChange',
    defaultValues,
  });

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
    const loadClientData = async () => {
      if (!userId) {
        setError('User ID not found. Please login again.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const result = await dispatch(fetchClientById(userId));

        if (result.payload && result.payload.client) {
          const client = result.payload.client;
          resetFormValues(client);
        } else if (result.error) {
          setError(result.payload || 'Failed to load profile data');
        }
      } catch (err) {
        setError('An error occurred while loading profile data: ' + err);
      } finally {
        setLoading(false);
      }
    };

    loadClientData();
  }, [dispatch, userId]);

  const onSubmit = async data => {
    try {
      setError(null);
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

      const result = await dispatch(
        updateClient({ id: userId, clientData: formattedData })
      );

      if (result.payload && result.payload.client) {
        toast.success('Profile updated successfully!');
        resetFormValues(result.payload.client);
      } else if (result.error) {
        toast.error(result.error.message || 'Failed to update profile');
      }
    } catch (err) {
      toast.error('An error occurred while updating profile: ' + err);
    }
  };

  const hasDirtyFields = Object.keys(dirtyFields).length > 0;

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-lg">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-full p-2 sm:max-w-2xl sm:p-6">
      <div className="rounded-lg bg-[var(--color-base-component)] p-6 shadow-md">
        <h1 className="mb-6 text-2xl font-bold">My Profile</h1>

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-lg bg-[var(--color-error-component)] p-3 text-[var(--color-error-text-color)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField
              label="First name"
              name="first_name"
              placeholder="First name"
              readOnly={false}
              error={errors.first_name}
              register={register}
              required={true}
            />
            <InputField
              label="Last name"
              name="last_name"
              placeholder="Last name"
              readOnly={false}
              error={errors.last_name}
              register={register}
              required={true}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField
              label="Phone number"
              name="phone_number"
              placeholder="+375255468934"
              readOnly={false}
              error={errors.phone_number}
              register={register}
              required={true}
            />
            <InputField
              label="Date of birth"
              name="date_of_birth"
              type="date"
              readOnly={false}
              error={errors.date_of_birth}
              register={register}
              required={true}
            />
          </div>

          <InputField
            label="Email"
            name="email"
            type="email"
            placeholder="Email"
            readOnly={false}
            error={errors.email}
            register={register}
          />

          <InputField
            label="Address"
            name="address"
            placeholder="Address"
            readOnly={false}
            error={errors.address}
            register={register}
          />

          <div className="flex gap-3 pt-4">
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={!isValid || !hasDirtyFields || isSubmitting}
                className={`rounded-lg px-4 py-2 text-white transition-colors ${
                  !isValid || !hasDirtyFields || isSubmitting
                    ? 'cursor-not-allowed bg-gray-400 opacity-50'
                    : 'bg-[var(--color-info)] hover:bg-[var(--color-info-hover)]'
                }`}
              >
                Save changes
              </button>
            </div>
          </div>
        </form>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Slide}
      />
    </div>
  );
};

export default MyProfile;
