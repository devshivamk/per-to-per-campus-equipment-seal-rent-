import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Calendar, ShieldCheck, ChevronLeft, CheckCircle2, Clock } from 'lucide-react';
import { getProductById } from '../../api/products';
import { checkAvailability, createRental } from '../../api/rentals';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function BookingPage() {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [quantity, setQuantity] = useState(Number(searchParams.get('quantity')) || 1);
  const [isAvailable, setIsAvailable] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [paymentMode, setPaymentMode] = useState('mock_pay');

  useEffect(() => {
    getProductById(productId)
      .then(({ data }) => setProduct(data.product))
      .catch(() => toast.error('Failed to load product'))
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (startDate && endDate && productId) {
      setCheckingAvail(true);
      checkAvailability({ productId, startDate, endDate, quantity })
        .then(({ data }) => setIsAvailable(data.available))
        .catch(() => setIsAvailable(false))
        .finally(() => setCheckingAvail(false));
    } else {
      setIsAvailable(null);
    }
  }, [productId, startDate, endDate, quantity]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!product) return <div className="page-container py-16 text-center text-gray-500">Product not found.</div>;

  const days = (startDate && endDate)
    ? Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)))
    : 0;
  const rentalFee = (product.rentalPricePerDay || 0) * days * quantity;
  const deposit = (product.securityDeposit || 0) * quantity;
  const total = rentalFee + deposit;

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      toast.error('Please specify rental start and end dates');
      return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      toast.error('End date must be after start date');
      return;
    }
    if (isAvailable === false) {
      toast.error('Selected dates are no longer available');
      return;
    }

    setBookingLoading(true);
    try {
      await createRental({ productId, startDate, endDate, quantity });
      toast.success('Rental booking request submitted successfully!');
      navigate('/my-rentals');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit booking');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <Link to={`/products/${productId}`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 mb-6 font-medium">
          <ChevronLeft className="h-4 w-4" /> Back to Equipment
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirm Rental Request</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="card p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary-600" /> Rental Schedule & Quantity
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Start Date *</label>
                  <input
                    type="date"
                    value={startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">End Date *</label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label">Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={product.rentalInventory || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="input-field w-32"
                />
              </div>

              {checkingAvail ? (
                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <LoadingSpinner size="sm" /> Checking availability...
                </div>
              ) : isAvailable !== null && (
                <div className={`mt-4 p-3 rounded-lg text-sm flex items-center gap-2 ${isAvailable ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {isAvailable ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  {isAvailable ? 'Inventory available for these dates' : 'Dates unavailable or insufficient quantity'}
                </div>
              )}
            </div>

            <div className="card p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary-600" /> Payment & Security Verification
              </h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer hover:bg-gray-50 border-primary-500 bg-primary-50/30">
                  <input
                    type="radio"
                    name="payment"
                    value="mock_pay"
                    checked={paymentMode === 'mock_pay'}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <div>
                    <span className="text-sm font-semibold text-gray-900 block">Mock Student Payment / Campus Escrow</span>
                    <span className="text-xs text-gray-500">Instant development simulation. No card required. Refundable deposit released upon return.</span>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer opacity-60">
                  <input type="radio" name="payment" value="gateway" disabled />
                  <div>
                    <span className="text-sm font-medium text-gray-600 block">UPI / Net Banking Gateway (Production)</span>
                    <span className="text-xs text-gray-400">Modular payment gateway interface prepared.</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <div className="flex gap-3 mb-4 pb-4 border-b">
                <img
                  src={getImageUrl(product.images)}
                  alt={product.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-medium text-gray-900 text-sm truncate">{product.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{product.campus}</p>
                  <StatusBadge status={product.condition} size="xs" />
                </div>
              </div>

              <h3 className="font-semibold text-gray-900 text-sm mb-3">Cost Breakdown</h3>
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex justify-between">
                  <span>Daily Rate</span>
                  <span>{formatCurrency(product.rentalPricePerDay)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration</span>
                  <span>{days} {days === 1 ? 'day' : 'days'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Units</span>
                  <span>x {quantity}</span>
                </div>
                <div className="flex justify-between font-medium text-gray-900 pt-1 border-t">
                  <span>Rental Subtotal</span>
                  <span>{formatCurrency(rentalFee)}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Refundable Deposit</span>
                  <span>+{formatCurrency(deposit)}</span>
                </div>
              </div>

              <div className="border-t pt-3 mb-6">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-gray-900">Total Due</span>
                  <span className="text-xl font-bold text-primary-700">{formatCurrency(total)}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Deposit refunded upon safe equipment return</p>
              </div>

              <button
                onClick={handleConfirmBooking}
                disabled={bookingLoading || isAvailable === false || days <= 0}
                className="btn-primary w-full justify-center py-2.5 text-sm"
              >
                {bookingLoading ? 'Submitting...' : 'Request Rental'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
