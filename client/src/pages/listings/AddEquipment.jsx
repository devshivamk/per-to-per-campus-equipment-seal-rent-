import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Plus } from 'lucide-react';
import { createProduct } from '../../api/products';
import { getCategories } from '../../api/categories';
import toast from 'react-hot-toast';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const LISTING_TYPES = ['RENT', 'SALE', 'BOTH'];

export default function AddEquipment() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { listingType: 'RENT', condition: 'Good', rentalInventory: 1, saleInventory: 0, securityDeposit: 0 },
  });
  const listingType = watch('listingType');

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = [...imageFiles, ...files].slice(0, 5);
    setImageFiles(newFiles);
    const previews = newFiles.map(f => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const removeImage = (index) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImageFiles(newFiles);
    setImagePreviews(newPreviews);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') formData.append(k, v); });
      imageFiles.forEach(f => formData.append('images', f));
      await createProduct(formData);
      toast.success('Listing submitted for review! It will appear once approved.');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Equipment Listing</h1>
        <p className="text-gray-500 mt-1">Your listing will be reviewed before it appears publicly.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl">
        <div className="card p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input {...register('title', { required: 'Title required', minLength: { value: 5, message: 'At least 5 characters' } })} className="input-field" placeholder="e.g. Casio fx-991ES Plus Scientific Calculator" />
              {errors.title && <p className="form-error">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea {...register('description', { required: 'Description required', minLength: { value: 20, message: 'At least 20 characters' } })} rows={4} className="input-field resize-none" placeholder="Describe the item, its condition, included accessories..." />
              {errors.description && <p className="form-error">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Category *</label>
                <select {...register('category', { required: 'Category required' })} className="input-field">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                {errors.category && <p className="form-error">{errors.category.message}</p>}
              </div>
              <div>
                <label className="label">Condition *</label>
                <select {...register('condition', { required: true })} className="input-field">
                  {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Campus / Location *</label>
              <input {...register('campus', { required: 'Campus required' })} className="input-field" placeholder="e.g. IIT Bombay, Powai" />
              {errors.campus && <p className="form-error">{errors.campus.message}</p>}
            </div>
          </div>
        </div>

        <div className="card p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-4">Listing Type & Pricing</h2>
          <div className="mb-4">
            <label className="label">Listing Type *</label>
            <div className="flex gap-3">
              {LISTING_TYPES.map(t => (
                <label key={t} className={`flex-1 border rounded-lg p-3 cursor-pointer text-center text-sm font-medium transition-all ${watch('listingType') === t ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                  <input {...register('listingType')} type="radio" value={t} className="sr-only" />
                  {t}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {(listingType === 'RENT' || listingType === 'BOTH') && (
              <>
                <div>
                  <label className="label">Rental Price/Day (₹) *</label>
                  <input {...register('rentalPricePerDay', { required: 'Required for rental', min: { value: 1, message: 'Must be > 0' } })} type="number" min="0" step="0.01" className="input-field" placeholder="50" />
                  {errors.rentalPricePerDay && <p className="form-error">{errors.rentalPricePerDay.message}</p>}
                </div>
                <div>
                  <label className="label">Rental Units Available</label>
                  <input {...register('rentalInventory')} type="number" min="1" className="input-field" defaultValue="1" />
                </div>
                <div>
                  <label className="label">Security Deposit (₹)</label>
                  <input {...register('securityDeposit')} type="number" min="0" className="input-field" placeholder="0" />
                </div>
              </>
            )}
            {(listingType === 'SALE' || listingType === 'BOTH') && (
              <>
                <div>
                  <label className="label">Sale Price (₹) *</label>
                  <input {...register('salePrice', { required: listingType !== 'RENT', min: { value: 1, message: 'Must be > 0' } })} type="number" min="0" step="0.01" className="input-field" placeholder="500" />
                  {errors.salePrice && <p className="form-error">{errors.salePrice.message}</p>}
                </div>
                <div>
                  <label className="label">Units for Sale</label>
                  <input {...register('saleInventory')} type="number" min="0" className="input-field" defaultValue="1" />
                </div>
              </>
            )}
          </div>
        </div>

        <div className="card p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-4">Photos (up to 5)</h2>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {imagePreviews.map((src, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {imagePreviews.length < 5 && (
              <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
                <Upload className="h-6 w-6 text-gray-400 mb-1" />
                <span className="text-xs text-gray-500">Add Photo</span>
                <input type="file" accept="image/*" multiple className="sr-only" onChange={handleImages} />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-500">Upload JPG, PNG or WebP. Max 5MB per image.</p>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            <Plus className="h-4 w-4" />
            {isSubmitting ? 'Submitting...' : 'Submit Listing'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  );
}
