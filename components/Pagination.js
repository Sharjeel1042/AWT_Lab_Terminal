import React from 'react';

const Pagination = ({ currentPage, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  const buttonClass = 'min-w-10 caps px-3 py-2 enabled:hover:bg-photo disabled:cursor-not-allowed disabled:opacity-30';
  // First page, last page and the pages around the current one
  const pages = [...Array(totalPages)]
    .map((_, index) => index + 1)
    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2);

  return (
    <nav aria-label="Pages" className="mt-12 flex flex-wrap justify-center gap-1">
      <button onClick={() => onChange(currentPage - 1)} disabled={currentPage <= 1} className={buttonClass}>
        Previous
      </button>

      {pages.map((page, index) => (
        <React.Fragment key={page}>
          {index > 0 && page - pages[index - 1] > 1 && <span className="px-2 py-2">…</span>}
          <button
            onClick={() => onChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={page === currentPage ? 'min-w-10 caps bg-ink px-3 py-2 text-white' : buttonClass}
          >
            {page}
          </button>
        </React.Fragment>
      ))}

      <button onClick={() => onChange(currentPage + 1)} disabled={currentPage >= totalPages} className={buttonClass}>
        Next
      </button>
    </nav>
  );
};

export default Pagination;
