import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ExternalLink } from 'lucide-react';
import { getWishlist, removeFromWishlist } from '../../api/wishlist';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = () => {
    setLoading(true);
    getWishlist()
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);
      toast.success('Removed from wishlist');
      setProducts(products.filter((p) => p._id !== productId));
    } catch {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Equipment</h1>
          <p className="text-gray-500 text-sm mt-1">Keep an eye on gear you wish to rent or buy later</p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Click the heart icon on any equipment to save it here for later."
          action={
            <Link to="/browse" className="btn-primary">
              Explore Equipment
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <div key={p._id} className="relative group">
              <ProductCard
                product={p}
                wishlisted={true}
                onWishlistChange={() => setProducts(products.filter((item) => item._id !== p._id))}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
