import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Fragment } from 'react';

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.pages <= 1) return null;
  const pages = Array.from({ length: meta.pages }, (_, i) => i + 1);
  const visiblePages = pages.filter(p => p === 1 || p === meta.pages || Math.abs(p - meta.page) <= 2);

  return (
    <div className="flex items-center justify-center gap-1 mt-8 flex-wrap">
      <button
        disabled={!meta.hasPrev}
        onClick={() => onPageChange(meta.page - 1)}
        className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {visiblePages.map((p, i, arr) => (
        <Fragment key={p}>
          {i > 0 && arr[i - 1] !== p - 1 && (
            <span key={`dots-${p}`} className="px-2 text-gray-400">...</span>
          )}
          <button
            onClick={() => onPageChange(p)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              p === meta.page
                ? 'bg-primary-600 text-white'
                : 'border border-gray-200 hover:bg-gray-50 text-gray-700'
            }`}
          >
            {p}
          </button>
        </Fragment>
      ))}

      <button
        disabled={!meta.hasNext}
        onClick={() => onPageChange(meta.page + 1)}
        className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
