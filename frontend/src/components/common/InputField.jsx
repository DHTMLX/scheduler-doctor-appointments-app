import { AiOutlineInfoCircle } from 'react-icons/ai';

const InputField = ({
  label,
  type = 'text',
  placeholder,
  readOnly,
  error,
  register,
  name,
  required = false,
  tooltip,
  ...rest
}) => (
  <label className="flex w-full flex-col items-start gap-1">
    <span className="flex items-center gap-2 font-semibold">
      {label}
      {required && <span className="text-red-500">*</span>}
      {tooltip && readOnly && (
        <div className="group relative">
          <AiOutlineInfoCircle 
            size={16} 
            className="cursor-help text-gray-500"
          />
          <div className="invisible absolute left-8 top-full z-60 mt-2 w-48 -translate-x-1/2 rounded-md bg-[var(--color-base-100)] px-3 py-2 text-xs opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
            {tooltip}
            <div className="absolute -top-1 left-[38%] h-2 w-2 -translate-x-1/2 rotate-45 bg-[var(--color-base-100)]"></div>
          </div>
        </div>
      )}
    </span>
    <input
      type={type}
      placeholder={placeholder}
      readOnly={readOnly}
      {...register(name)}
      className={`w-full rounded border bg-[var(--color-base-component)] px-3 py-2 text-[var(--color-base-900)] focus-within:border-gray-500 focus-within:outline-none ${
        error ? 'border-red-500' : 'border-gray-300'
      }`}
      {...rest}
    />
    {error && <p className="text-sm text-red-500">{error.message}</p>}
  </label>
);

export default InputField;
