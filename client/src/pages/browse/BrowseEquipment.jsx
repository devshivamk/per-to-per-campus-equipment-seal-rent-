import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X } from 'lucide-react';
import { getProducts } from '../../api/products';
import { getCategories } from '../../api/categories';
import ProductCard from '../../components/product/ProductCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Search, SlidersHorizontal } from 'lucide-react';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

export default function BrowseEquipment() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const listingType = searchParams.get('listingType') || '';
  const condition = searchParams.get('condition') || '';
  const campus = searchParams.get('campus') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');

  const [localQ, setLocalQ] = useState(q);

  useEffect(() => { getCategories().then(({ data }) => setCategories(data.categories || [])).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12, sortBy };
    if (q) params.q = q;
    if (category) params.category = category;
    if (listingType) params.listingType = listingType;
    if (condition) params.condition = condition;
    if (campus) params.campus = campus;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    getProducts(params)
      .then(({ data }) => { setProducts(data.products || []); setPagination(data.pagination); })
      .catch(() => { setProducts([]); })
      .finally(() => setLoading(false));
  }, [q, category, listingType, condition, campus, minPrice, maxPrice, sortBy, page]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    if (key !== 'page') p.delete('page');
    setSearchParams(p);
  };

  const clearFilters = () => {
    setSearchParams({ ...(q ? { q } : {}) });
    setLocalQ(q);
  };

  const hasFilters = category || listingType || condition || campus || minPrice || maxPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="page-container py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {q ? `Results for "${q}"` : 'Browse Equipment'}
            </h1>
            {pagination && <p className="text-sm text-gray-500 mt-1">{pagination.total} item{pagination.total !== 1 ? 's' : ''} found</p>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn-secondary md:hidden text-sm">
              <Filter className="h-4 w-4" /> Filters
            </button>
            <select
              value={sortBy}
              onChange={(e) => updateParam('sortBy', e.target.value)}
              className="input-field w-auto text-sm py-2"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Search bar */}
        <form onSubmit={(e) => { e.preventDefault(); updateParam('q', localQ); }} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={localQ}
              onChange={(e) => setLocalQ(e.target.value)}
              placeholder="Search equipment..."
              className="input-field pl-9"
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
        </form>

        <div className="flex gap-6">
          {/* Sidebar - desktop always visible, mobile toggle */}
          <aside className={`${sidebarOpen ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
            <div className="card p-4 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Filters</h3>
                {hasFilters && <button onClick={clearFilters} className="text-xs text-red-500 hover:underline flex items-center gap-1"><X className="h-3 w-3" /> Clear</button>}
              </div>

              {/* Listing Type */}
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">Listing Type</p>
                {['', 'RENT', 'SALE', 'BOTH'].map(t => (
                  <label key={t} className="flex items-center gap-2 mb-1.5 cursor-pointer">
                    <input type="radio" name="listingType" value={t} checked={listingType === t} onChange={() => updateParam('listingType', t)} className="text-primary-600" />
                    <span className="text-sm text-gray-700">{t || 'All'}</span>
                  </label>
                ))}
              </div>

              {/* Category */}
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">Category</p>
                <select value={category} onChange={(e) => updateParam('category', e.target.value)} className="input-field text-sm py-2">
                  <option value="">All Categories</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>

              {/* Condition */}
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">Condition</p>
                {CONDITIONS.map(c => (
                  <label key={c} className="flex items-center gap-2 mb-1.5 cursor-pointer">
                    <input type="checkbox" checked={condition === c} onChange={(e) => updateParam('condition', e.target.checked ? c : '')} className="rounded text-primary-600" />
                    <span className="text-sm text-gray-700">{c}</span>
                  </label>
                ))}
              </div>

              {/* Price Range */}
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">Price Range (₹)</p>
                <div className="flex gap-2">
                  <input type="number" placeholder="Min" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="input-field text-sm py-2 w-1/2" />
                  <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="input-field text-sm py-2 w-1/2" />
                </div>
              </div>

              {/* Campus */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Campus</p>
                <input type="text" placeholder="Search campus..." value={campus} onChange={(e) => updateParam('campus', e.target.value)} className="input-field text-sm py-2" />
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <LoadingSpinner className="py-20" size="lg" />
            ) : products.length === 0 ? (
              <EmptyState
                title="No equipment found"
                description="Try adjusting your filters or search terms."
                action={<button onClick={clearFilters} className="btn-secondary">Clear Filters</button>}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>
                <Pagination meta={pagination} onPageChange={(p) => updateParam('page', p)} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
