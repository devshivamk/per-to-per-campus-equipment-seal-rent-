import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Star, User, Calendar, Tag, Package, ShoppingCart, Heart, Flag, ChevronLeft } from 'lucide-react';
import { getProductById } from '../../api/products';
import { getProductReviews } from '../../api/reviews';
import { addToWishlist, removeFromWishlist, getWishlist } from '../../api/wishlist';
import { createOrder } from '../../api/orders';
import { checkAvailability, createRental } from '../../api/rentals';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState('details');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [orderLoading, setOrderLoading] = useState(false);

  // Rental state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [availability, setAvailability] = useState(null);
  const [availLoading, setAvailLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [rentalTotal, setRentalTotal] = useState(null);

  useEffect(() => {
    Promise.all([
      getProductById(id),
      getProductReviews(id),
      isAuthenticated ? getWishlist() : Promise.resolve({ data: { products: [] } }),
    ]).then(([p, r, w]) => {
      setProduct(p.data.product);
      setReviews(r.data.reviews || []);
      const wishlisted = (w.data.products || []).some(wp => (wp._id || wp) === id);
      setIsWishlisted(wishlisted);
    }).catch(() => toast.error('Failed to load product'))
    .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  useEffect(() => {
    if (startDate && endDate && product?.rentalPricePerDay) {
      const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
      if (days > 0) {
        setRentalTotal({
          days,
          rental: product.rentalPricePerDay * days * quantity,
          deposit: (product.securityDeposit || 0) * quantity,
        });
      } else {
        setRentalTotal(null);
      }
    } else {
      setRentalTotal(null);
    }
  }, [startDate, endDate, quantity, product]);

  const handleCheckAvailability = async () => {
    if (!startDate || !endDate) { toast.error('Select start and end dates'); return; }
    setAvailLoading(true);
    try {
      const { data } = await checkAvailability({ productId: id, startDate, endDate, quantity });
      setAvailability(data);
    } catch { toast.error('Failed to check availability'); }
    finally { setAvailLoading(false); }
  };

  const handleBookRental = async () => {
    if (!isAuthenticated) { toast.error('Please log in to book'); navigate('/login'); return; }
    if (!availability?.available) { toast.error('Not available for selected dates'); return; }
    setBookingLoading(true);
    try {
      await createRental({ productId: id, startDate, endDate, quantity });
      toast.success('Booking request sent! Waiting for owner approval.');
      navigate('/my-rentals');
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setBookingLoading(false); }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { toast.error('Please log in to order'); navigate('/login'); return; }
    setOrderLoading(true);
    try {
      await createOrder({ productId: id, quantity });
      toast.success('Order placed! Waiting for seller confirmation.');
      navigate('/my-orders');
    } catch (err) { toast.error(err.response?.data?.message || 'Order failed'); }
    finally { setOrderLoading(false); }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please log in'); return; }
    try {
      if (isWishlisted) { await removeFromWishlist(id); setIsWishlisted(false); toast.success('Removed from wishlist'); }
      else { await addToWishlist(id); setIsWishlisted(true); toast.success('Added to wishlist'); }
    } catch { toast.error('Wishlist update failed'); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!product) return <div className="page-container py-20 text-center"><p className="text-gray-500">Product not found.</p></div>;

  const isOwner = user?._id === product.owner?._id;
  const canRent = ['RENT', 'BOTH'].includes(product.listingType);
  const canBuy = ['SALE', 'BOTH'].includes(product.listingType);
  const avgRating = product.averageRating || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="page-container">
        <Link to="/browse" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ChevronLeft className="h-4 w-4" /> Back to Browse
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Image Gallery */}
          <div>
            <div className="aspect-video bg-gray-100 rounded-2xl overflow-hidden mb-3">
              <img
                src={getImageUrl(product.images ? [product.images[activeImg]] : [])}
                alt={product.title}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/600x400?text=No+Image'; }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${i === activeImg ? 'border-primary-600' : 'border-transparent'}`}>
                    <img src={getImageUrl([img])} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="flex gap-2 mb-3">
              <StatusBadge status={product.listingType} />
              <StatusBadge status={product.condition} />
              <StatusBadge status={product.moderationStatus} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.title}</h1>

            {product.averageRating > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className={`h-4 w-4 ${s <= Math.round(avgRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-600">{avgRating} ({product.reviewCount} reviews)</span>
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {product.campus}</span>
              {product.category && <span className="flex items-center gap-1"><Tag className="h-4 w-4" /> {product.category.name}</span>}
            </div>

            {/* Pricing */}
            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              {canRent && (
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-primary-700">{formatCurrency(product.rentalPricePerDay)}</span>
                  <span className="text-gray-500">/day</span>
                </div>
              )}
              {canBuy && (
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-2xl font-bold text-accent-600">{formatCurrency(product.salePrice)}</span>
                  <span className="text-gray-500 text-sm">to buy</span>
                </div>
              )}
              {product.securityDeposit > 0 && <p className="text-sm text-gray-500">Security deposit: {formatCurrency(product.securityDeposit)}</p>}
            </div>

            {/* Owner */}
            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 mb-5">
              <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                {product.owner?.profileImage
                  ? <img src={product.owner.profileImage} className="w-full h-full rounded-full object-cover" alt="" />
                  : <span className="font-bold text-primary-700">{product.owner?.name?.[0]}</span>
                }
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{product.owner?.name}</p>
                <p className="text-xs text-gray-500">{product.owner?.college}</p>
              </div>
              <User className="h-4 w-4 text-gray-400 ml-auto" />
            </div>

            {/* Wishlist */}
            {!isOwner && (
              <button onClick={handleWishlist} className={`flex items-center gap-2 text-sm mb-3 ${isWishlisted ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}>
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500' : ''}`} />
                {isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="card mb-8">
          <div className="flex border-b overflow-x-auto">
            {['details', ...(canRent && !isOwner ? ['rent'] : []), ...(canBuy && !isOwner ? ['buy'] : []), 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium capitalize whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'rent' ? 'Book Rental' : tab === 'buy' ? 'Purchase' : tab}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Details Tab */}
            {activeTab === 'details' && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Condition</p>
                    <p className="font-medium text-gray-900">{product.condition}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Rental Units Available</p>
                    <p className="font-medium text-gray-900">{product.rentalInventory}</p>
                  </div>
                  {canBuy && <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Units for Sale</p>
                    <p className="font-medium text-gray-900">{product.saleInventory}</p>
                  </div>}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Listed On</p>
                    <p className="font-medium text-gray-900">{formatDate(product.createdAt)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Rent Tab */}
            {activeTab === 'rent' && canRent && !isOwner && (
              <div className="max-w-md">
                <h3 className="font-semibold text-gray-900 mb-4">Book Rental</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Start Date</label>
                    <input type="date" value={startDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => { setStartDate(e.target.value); setAvailability(null); }} className="input-field" />
                  </div>
                  <div>
                    <label className="label">End Date</label>
                    <input type="date" value={endDate} min={startDate || new Date().toISOString().split('T')[0]} onChange={(e) => { setEndDate(e.target.value); setAvailability(null); }} className="input-field" />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="label">Quantity</label>
                  <input type="number" min="1" max={product.rentalInventory} value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} className="input-field w-24" />
                </div>

                {rentalTotal && (
                  <div className="bg-primary-50 rounded-xl p-4 mb-4">
                    <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">Duration</span><span className="font-medium">{rentalTotal.days} day{rentalTotal.days !== 1 ? 's' : ''}</span></div>
                    <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">Rental Amount</span><span className="font-medium">{formatCurrency(rentalTotal.rental)}</span></div>
                    {rentalTotal.deposit > 0 && <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">Security Deposit</span><span className="font-medium">{formatCurrency(rentalTotal.deposit)}</span></div>}
                    <div className="flex justify-between font-bold border-t pt-2 mt-2"><span>Total</span><span className="text-primary-700">{formatCurrency(rentalTotal.rental + rentalTotal.deposit)}</span></div>
                  </div>
                )}

                <button onClick={handleCheckAvailability} disabled={!startDate || !endDate || availLoading} className="btn-secondary w-full justify-center mb-3">
                  {availLoading ? 'Checking...' : 'Check Availability'}
                </button>

                {availability && (
                  <div className={`text-sm p-3 rounded-lg mb-3 ${availability.available ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {availability.available
                      ? `✓ Available! ${availability.availableQuantity} unit(s) free for these dates.`
                      : `✗ Not available. Only ${availability.availableQuantity} unit(s) available.`}
                  </div>
                )}

                <button onClick={handleBookRental} disabled={!availability?.available || bookingLoading} className="btn-primary w-full justify-center">
                  <Calendar className="h-4 w-4" />
                  {bookingLoading ? 'Booking...' : 'Request Booking'}
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">The owner will review and approve your request.</p>
              </div>
            )}

            {/* Buy Tab */}
            {activeTab === 'buy' && canBuy && !isOwner && (
              <div className="max-w-md">
                <h3 className="font-semibold text-gray-900 mb-4">Purchase Equipment</h3>
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex justify-between mb-1"><span className="text-gray-600 text-sm">Unit Price</span><span className="font-medium">{formatCurrency(product.salePrice)}</span></div>
                  <div className="flex justify-between mb-1"><span className="text-gray-600 text-sm">Quantity</span>
                    <input type="number" min="1" max={product.saleInventory} value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} className="input-field w-20 py-1 text-right text-sm" />
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2 mt-2"><span>Total</span><span className="text-accent-600">{formatCurrency(product.salePrice * quantity)}</span></div>
                </div>
                <p className="text-sm text-gray-500 mb-4">Available: {product.saleInventory} unit(s) · Campus pickup at {product.campus}</p>
                <button onClick={handleBuyNow} disabled={orderLoading || product.saleInventory < quantity} className="btn-primary w-full justify-center">
                  <ShoppingCart className="h-4 w-4" />
                  {orderLoading ? 'Placing order...' : 'Place Order'}
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">Mock payment — no real charges. Campus pickup arranged with seller.</p>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Reviews ({reviews.length})</h3>
                {reviews.length === 0 ? (
                  <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p>
                ) : reviews.map(r => (
                  <div key={r._id} className="border-b pb-4 mb-4 last:border-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary-700">{r.reviewer?.name?.[0]}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{r.reviewer?.name}</p>
                        <div className="flex">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} className={`h-3 w-3 ${s <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                          ))}
                        </div>
                      </div>
                      <span className="ml-auto text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
