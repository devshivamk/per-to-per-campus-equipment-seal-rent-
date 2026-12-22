import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MessageSquare, ChevronLeft, Send } from 'lucide-react';
import { getProductReviews, createReview } from '../../api/reviews';
import { getProductById } from '../../api/products';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, getImageUrl } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ReviewsPage() {
  const { productId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // New review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetails = () => {
    setLoading(true);
    Promise.all([
      getProductById(productId),
      getProductReviews(productId),
    ])
      .then(([p, r]) => {
        setProduct(p.data.product);
        setReviews(r.data.reviews || []);
      })
      .catch(() => toast.error('Failed to load review data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (productId) fetchDetails();
  }, [productId]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to submit a review');
      return;
    }
    setSubmitting(true);
    try {
      await createReview({ productId, rating, comment });
      toast.success('Review posted successfully!');
      setComment('');
      fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Eligibility check failed: Only students with completed rentals or orders can review this equipment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <Link to={`/products/${productId}`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 mb-6">
        <ChevronLeft className="h-4 w-4" /> Back to Equipment Details
      </Link>

      {product && (
        <div className="card p-6 mb-8 flex items-center gap-4">
          <img
            src={getImageUrl(product.images)}
            alt={product.title}
            className="w-16 h-16 rounded-xl object-cover"
          />
          <div>
            <h1 className="text-xl font-bold text-gray-900">{product.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center text-amber-500">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-sm ml-1 text-gray-800">{product.averageRating || 'Unrated'}</span>
              </div>
              <span className="text-xs text-gray-400">({product.reviewCount || 0} reviews)</span>
            </div>
          </div>
        </div>
      )}

      {/* Review Submission Form */}
      {isAuthenticated && (
        <div className="card p-6 mb-8">
          <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary-600" /> Write an Equipment Review
          </h2>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="label">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300 hover:text-amber-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Comment</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with the equipment condition, accuracy, and owner responsiveness..."
                rows={3}
                className="input-field"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-sm flex items-center gap-2"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Post Verified Review'}
            </button>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Student Feedback</h2>
        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Be the first student to rent or purchase this item and leave verified feedback."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="card p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-gray-900">
                      {rev.reviewer?.name || 'Student Reviewer'}
                    </span>
                    <span className="text-xs text-gray-400">· {formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
