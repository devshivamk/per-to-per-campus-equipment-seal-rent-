import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Upload, X, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { getProductById, updateProduct } from '../../api/products';
import { getCategories } from '../../api/categories';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const LISTING_TYPES = ['RENT', 'SALE', 'BOTH'];

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Photos state: existing photos + newly added photos
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm();
  const listingType = watch('listingType');

  useEffect(() => {
    Promise.all([getProductById(id), getCategories()])
      .then(([p, c]) => {
        const prod = p.data.product;
        setProduct(prod);
        setCategories(c.data.categories || []);
        setExistingImages(prod.images || []);
        reset({
          title: prod.title,
          description: prod.description,
          category: prod.category?._id || prod.category,
          condition: prod.condition,
          listingType: prod.listingType,
          rentalPricePerDay: prod.rentalPricePerDay,
          salePrice: prod.salePrice,
          securityDeposit: prod.securityDeposit,
          rentalInventory: prod.rentalInventory,
          saleInventory: prod.saleInventory,
          campus: prod.campus,
        });
      })
      .catch(() => toast.error('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id, reset]);

  const handleNewImages = (e) => {
    const files = Array.from(e.target.files);
    const availableSlots = 5 - (existingImages.length + newImageFiles.length);
    if (availableSlots <= 0) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    const filesToAdd = files.slice(0, availableSlots);
    const updatedFiles = [...newImageFiles, ...filesToAdd];
    setNewImageFiles(updatedFiles);
    setNewImagePreviews(updatedFiles.map(f => URL.createObjectURL(f)));
  };

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    const updatedFiles = newImageFiles.filter((_, i) => i !== index);
    setNewImageFiles(updatedFiles);
    setNewImagePreviews(updatedFiles.map(f => URL.createObjectURL(f)));
  };

  const totalImagesCount = existingImages.length + newImageFiles.length;

  const onSubmit = async (data) => {
    if (totalImagesCount === 0) {
      toast.error('Please keep or upload at least one image');
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== '') formData.append(k, v);
      });

      // Send list of existing images to keep
      formData.append('existingImages', JSON.stringify(existingImages));

      // Append new image files
      newImageFiles.forEach(f => formData.append('images', f));

      await updateProduct(id, formData);
      toast.success('Listing and photos updated successfully!');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/my-listings')}
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary-600 mb-2 font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Listings
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Edit Listing</h1>
          <p className="text-gray-500 text-sm mt-1">Update equipment details, pricing, and product photos</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl">
        {/* Basic Information */}
        <div className="card p-6 mb-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Basic Information</h2>
          <div>
            <label className="label">Title *</label>
            <input {...register('title', { required: 'Title required' })} className="input-field" />
            {errors.title && <p className="form-error">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea {...register('description', { required: 'Description required' })} rows={4} className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select {...register('category')} className="input-field">
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Condition</label>
              <select {...register('condition')} className="input-field">
                {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Campus</label>
            <input {...register('campus')} className="input-field" />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="card p-6 mb-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Pricing & Availability</h2>
          <div>
            <label className="label">Listing Type</label>
            <div className="flex gap-3">
              {LISTING_TYPES.map(t => (
                <label key={t} className={`flex-1 border rounded-lg p-3 cursor-pointer text-center text-sm font-medium transition-all ${listingType === t ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-700'}`}>
                  <input {...register('listingType')} type="radio" value={t} className="sr-only" />
                  {t}
                </label>
              ))}
            </div>
          </div>
          {(listingType === 'RENT' || listingType === 'BOTH') && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Rental Price/Day (₹)</label>
                <input {...register('rentalPricePerDay')} type="number" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Security Deposit (₹)</label>
                <input {...register('securityDeposit')} type="number" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Rental Units</label>
                <input {...register('rentalInventory')} type="number" min="1" className="input-field" />
              </div>
            </div>
          )}
          {(listingType === 'SALE' || listingType === 'BOTH') && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Sale Price (₹)</label>
                <input {...register('salePrice')} type="number" min="0" className="input-field" />
              </div>
              <div>
                <label className="label">Units for Sale</label>
                <input {...register('saleInventory')} type="number" min="0" className="input-field" />
              </div>
            </div>
          )}
        </div>

        {/* Photos Management Card */}
        <div className="card p-6 mb-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary-600" /> Equipment Photos
            </h2>
            <span className="text-xs text-gray-500 font-medium">{totalImagesCount} / 5 photos</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {/* Existing Images */}
            {existingImages.map((img, i) => (
              <div key={`existing-${i}`} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200 group">
                <img
                  src={getImageUrl([img])}
                  alt="Existing"
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=Image'; }}
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(i)}
                  title="Remove image"
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
                <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                  Current
                </span>
              </div>
            ))}

            {/* Newly Selected Image Previews */}
            {newImagePreviews.map((src, i) => (
              <div key={`new-${i}`} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 border-primary-500 group">
                <img src={src} alt="New upload" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeNewImage(i)}
                  title="Remove new image"
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
                <span className="absolute bottom-1 left-1 bg-primary-600 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                  New
                </span>
              </div>
            ))}

            {/* Add More Photos Button */}
            {totalImagesCount < 5 && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-500 hover:bg-primary-50/40 flex flex-col items-center justify-center cursor-pointer transition-all">
                <Upload className="h-5 w-5 text-gray-400 mb-1" />
                <span className="text-[11px] text-gray-500 font-medium">Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleNewImages}
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-400">
            You can keep existing photos, delete unwanted ones by clicking the (X) button, or upload new replacement photos.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate('/my-listings')} className="btn-ghost">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
