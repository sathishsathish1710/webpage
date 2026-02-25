import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg glass-card text-white disabled:opacity-30 hover:bg-white/10"
      >
        <FiChevronLeft />
      </button>
      {pages.map((page, i) => (
        <button
          key={i}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
            page === currentPage
              ? 'bg-accent text-white'
              : typeof page === 'number'
              ? 'glass-card text-gray-300 hover:bg-white/10'
              : 'text-gray-500'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg glass-card text-white disabled:opacity-30 hover:bg-white/10"
      >
        <FiChevronRight />
      </button>
    </div>
  );
};

export default Pagination;
