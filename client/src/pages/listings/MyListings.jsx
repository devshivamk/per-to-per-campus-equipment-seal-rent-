import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { getMyProducts, deleteProduct } from '../../api/products';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function MyListings() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = () => {
    setLoading(true);
    getMyProducts()
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => toast.error('Failed to load listings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteProduct(deleteId);
      toast.success('Listing removed');
      setDeleteId(null);
      load();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleteLoading(false); }
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-500 mt-1">{products.length} listing{products.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/listings/add" className="btn-primary"><Plus className="h-4 w-4" /> Add Equipment</Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Start earning by listing your college equipment for rent or sale."
          action={<Link to="/listings/add" className="btn-primary">Add First Listing</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products.map(p => (
            <div key={p._id} className="card p-4 flex items-center gap-4">
              <img src={getImageUrl(p.images)} alt={p.title} className="h-16 w-16 rounded-lg object-cover flex-shrink-0 bg-gray-100" onError={(e) => { e.target.src = 'https://via.placeholder.com/64x64?text=N/A'; }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900 text-sm truncate">{p.title}</h3>
                  <StatusBadge status={p.moderationStatus} size="xs" />
                  <StatusBadge status={p.listingType} size="xs" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {p.rentalPricePerDay && `Rent: ${formatCurrency(p.rentalPricePerDay)}/day`}
                  {p.salePrice && ` · Buy: ${formatCurrency(p.salePrice)}`}
                </p>
                <p className="text-xs text-gray-400">Added {formatDate(p.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to={`/products/${p._id}`} className="btn-ghost text-xs py-1.5 px-2"><Eye className="h-3.5 w-3.5" /></Link>
                <Link to={`/listings/edit/${p._id}`} className="btn-secondary text-xs py-1.5 px-2"><Edit className="h-3.5 w-3.5" /></Link>
                <button onClick={() => setDeleteId(p._id)} className="btn-danger text-xs py-1.5 px-2"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Listing"
        message="Are you sure you want to remove this listing? This action cannot be undone."
        confirmText="Delete"
        danger
        loading={deleteLoading}
      />
    </div>
  );
}
