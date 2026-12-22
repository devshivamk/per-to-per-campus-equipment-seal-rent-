import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, GraduationCap, Building, Phone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../api/auth';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { CAMPUSES } from '../../utils/campuses';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      college: user?.college || '',
      branch: user?.branch || '',
      profileImage: user?.profileImage || '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { data } = await api.patch('/users/profile', values);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Student Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your campus identity and contact details</p>
      </div>

      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-gray-100">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary-100 border-2 border-primary-200 flex items-center justify-center text-primary-700 font-bold text-2xl overflow-hidden">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase()
              )}
            </div>
            {user?.isVerified && (
              <div className="absolute bottom-0 right-0 bg-accent-500 text-white rounded-full p-1" title="Campus Verified Student">
                <ShieldCheck className="h-4 w-4" />
              </div>
            )}
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
              {user?.isVerified && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-accent-50 text-accent-700 font-medium">
                  <CheckCircle2 className="h-3 w-3" /> Campus Verified
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-0.5 flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="h-3.5 w-3.5" /> {user?.email}
            </p>
            <p className="text-xs text-gray-400 mt-1 capitalize">Role: {user?.role}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="pt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                {...register('name', { required: 'Name is required' })}
                type="text"
                className="input-field"
              />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Phone Number</label>
              <input
                {...register('phone')}
                type="tel"
                placeholder="+91 9876543210"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">College / University</label>
              <select {...register('college')} className="input-field">
                <option value="">Select your campus</option>
                {CAMPUSES.map(campus => <option key={campus} value={campus}>{campus}</option>)}
                {user?.college && !CAMPUSES.includes(user.college) && (
                  <option value={user.college}>{user.college} (current)</option>
                )}
              </select>
            </div>

            <div>
              <label className="label">Department / Branch</label>
              <input
                {...register('branch')}
                type="text"
                className="input-field"
                placeholder="e.g. Electrical & Electronics"
              />
            </div>
          </div>

          <div>
            <label className="label">Profile Picture Image URL</label>
            <input
              {...register('profileImage')}
              type="url"
              className="input-field"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
