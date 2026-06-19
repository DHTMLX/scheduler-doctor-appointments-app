import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import { useState } from 'react';

const PasswordField = ({
  label,
  placeholder,
  readOnly,
  error,
  register,
  name,
  required = false,
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <label className="flex w-1/2 flex-col items-start gap-1 pr-2">
      <span className="font-semibold">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
      <div className="relative w-full">
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          readOnly={readOnly}
          {...register(name)}
          className={`w-full rounded border bg-[var(--color-base-component)] px-3 py-2 focus-within:border-gray-500 focus-within:outline-none ${
            error
              ? 'border-[var(--color-error)]'
              : 'border-[var(--color-base-300)]'
          }`}
          {...rest}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2"
          onClick={() => setShowPassword(s => !s)}
          tabIndex={-1}
        >
          {showPassword ? (
            <IoEyeOutline size={20} />
          ) : (
            <IoEyeOffOutline size={20} />
          )}
        </button>
      </div>
      {error && (
        <p className="text-sm text-[var(--color-error)]">{error.message}</p>
      )}
    </label>
  );
};

export default PasswordField;
