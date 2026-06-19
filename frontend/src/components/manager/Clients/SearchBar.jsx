export default function SearchBar({ value, onChange, onClick }) {
  return (
    <div className="flex w-full gap-4 max-sm:flex-col">
      <input
        type="text"
        name="search"
        placeholder="Search"
        value={value}
        onChange={onChange}
        autoFocus
        className="flex-grow rounded border bg-[var(--color-base-component)] px-3 py-2 text-[var(--color-base-900)] focus:outline-none"
      />
      <button
        onClick={onClick}
        className="w-fit rounded bg-[var(--color-info)] px-4 py-2 text-white"
      >
        + New Client
      </button>
    </div>
  );
}
