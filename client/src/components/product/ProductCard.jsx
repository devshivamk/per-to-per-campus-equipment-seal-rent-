import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Heart, Tag, Clock } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, getImageUrl, truncate } from '../../utils/formatters';
import { addToWishlist, removeFromWishlist } from '../../api/wishlist';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product, wishlisted = false, onWishlistChange }) {
  const { isAuthenticated } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(wishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) { toast.error('Please log in to add to wishlist'); return; }
    setWishlistLoading(true);
    try {
      if (isWishlisted) {
        await removeFromWishlist(product._id);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product._id);
        setIsWishlisted(true);
        toast.success('Added to wishlist');
      }
      onWishlistChange?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  const stars = Math.round(product.averageRating || 0);

  return (
    <Link to={`/products/${product._id}`} className="card group flex flex-col hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        <img
          src={getImageUrl(product.images)}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=No+Image'; }}
        />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <StatusBadge status={product.listingType} size="xs" />
          <span className="bg-white/90 text-gray-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
            {product.condition}
          </span>
        </div>
        <button
          onClick={handleWishlist}
          disabled={wishlistLoading}
          className={`absolute top-2 right-2 p-1.5 rounded-full shadow-sm transition-colors ${
            isWishlisted ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {product.category && (
          <div className="flex items-center gap-1 text-xs text-primary-600 font-medium mb-1">
            <Tag className="h-3 w-3" />
            {product.category.name}
          </div>
        )}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-primary-600 transition-colors">
          {truncate(product.title, 60)}
        </h3>

        {/* Campus */}
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <MapPin className="h-3 w-3" /> {product.campus}
        </div>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {[1,2,3,4,5].map(s => (
              <Star key={s} className={`h-3 w-3 ${s <= stars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
            ))}
            <span className="text-xs text-gray-500">({product.reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="mt-auto pt-3 border-t border-gray-50">
          {product.listingType === 'RENT' || product.listingType === 'BOTH' ? (
            <div className="flex items-center justify-between">
              <div>
                <span className="text-primary-700 font-bold text-base">{formatCurrency(product.rentalPricePerDay)}</span>
                <span className="text-gray-500 text-xs">/day</span>
              </div>
              {product.listingType === 'BOTH' && product.salePrice && (
                <span className="text-xs text-accent-600 font-medium">Also for sale</span>
              )}
            </div>
          ) : (
            <span className="text-accent-600 font-bold text-base">{formatCurrency(product.salePrice)}</span>
          )}
        </div>

        <span className="btn-primary mt-3 w-full justify-center text-sm py-2">View Details</span>
      </div>
    </Link>
  );
}
