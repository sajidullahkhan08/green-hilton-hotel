import Icon from './Icon';

export default function Pagination({ page, pages, total, onPageChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <span>
        Page {page} of {pages}
        {typeof total === 'number' ? ` · ${total} records` : ''}
      </span>
      <div className="pagination__controls">
        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <Icon name="arrowLeft" size={14} />
        </button>
        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          aria-label="Next page"
        >
          <Icon name="arrowRight" size={14} />
        </button>
      </div>
    </nav>
  );
}
