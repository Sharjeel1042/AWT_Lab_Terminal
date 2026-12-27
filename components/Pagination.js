import React from 'react';

const Pagination = ({ currentPage, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  const buttonClass = 'px-3 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300';
  // First page, last page and the pages around the current one
  const pages = [...Array(totalPages)]
    .map((_, index) => index + 1)
    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2);

  return (
    <div className="flex flex-wrap justify-center gap-2 mt-6">
      <button
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className={buttonClass}
      >
        Previous
      </button>

      {pages.map((page, index) => (
        <React.Fragment key={page}>
          {index > 0 && page - pages[index - 1] > 1 && <span className="px-2 py-2">...</span>}
          <button
            onClick={() => onChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={page === currentPage ? 'px-3 py-2 rounded-lg bg-primary-600 text-white' : buttonClass}
          >
            {page}
          </button>
        </React.Fragment>
      ))}

      <button
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={buttonClass}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
