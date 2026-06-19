function getPageNumbers(currentPage, totalPages, maxVisible = 5) {
  if (totalPages === 1) return [1];

  const pages = [];

  if (totalPages <= maxVisible + 2) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  pages.push(1);

  let start = Math.max(currentPage - Math.floor(maxVisible / 2), 2);
  let end = Math.min(currentPage + Math.floor(maxVisible / 2), totalPages - 1);

  if (start <= 2) {
    start = 2;
    end = maxVisible;
  }
  if (end >= totalPages - 1) {
    end = totalPages - 1;
    start = totalPages - maxVisible + 1;
  }

  if (start > 2) {
    pages.push('...');
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < totalPages - 1) {
    pages.push('...');
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  currentPage,
  total,
  pageSize,
  onPageChange,
}) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages < 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className="mt-auto flex w-full justify-center space-x-2">
      {pages.map((page, i) =>
        page === '...' ? (
          <span key={i} className="px-3 py-1">
            …
          </span>
        ) : (
          <button
            key={i}
            onClick={() => onPageChange(page)}
            type="button"
            className={`rounded px-3 py-1 transition-colors duration-200 ease-in-out ${
              currentPage === page
                ? 'bg-[var(--color-info)] text-white'
                : 'bg-[var(--color-base-300)] hover:bg-[var(--color-base-300-hover)]'
            }`}
          >
            {page}
          </button>
        )
      )}
    </div>
  );
}
