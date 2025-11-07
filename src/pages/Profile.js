import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  User, 
  Mail, 
  Phone, 
  Car, 
  Save, 
  Edit3,
  Shield,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      phoneNumber: user?.phoneNumber || '',
      vehicleRegistration: user?.vehicleRegistration || '',
    },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const result = await updateProfile(data);
      if (result.success) {
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-lightGray">Profile Settings</h1>
          <p className="text-lightGray/70 mt-1">
            Manage your account information and preferences
          </p>
        </div>
        
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="btn-outline"
        >
          <Edit3 className="h-4 w-4 mr-2" />
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-lightGray mb-6">Basic Information</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-lightGray mb-2">
                  <User className="inline h-4 w-4 mr-2" />
                  Full Name
                </label>
                <input
                  {...register('fullName', {
                    required: 'Full name is required',
                    minLength: {
                      value: 2,
                      message: 'Full name must be at least 2 characters',
                    },
                  })}
                  type="text"
                  disabled={!isEditing}
                  className={`input ${!isEditing ? 'bg-custom-dark/50' : ''} ${
                    errors.fullName ? 'border-red-500' : ''
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-400">{errors.fullName.message}</p>
                )}
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-lightGray mb-2">
                  <Mail className="inline h-4 w-4 mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input bg-custom-dark/50"
                />
                <p className="mt-1 text-xs text-lightGray/50">
                  Email cannot be changed. Contact support if needed.
                </p>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-lightGray mb-2">
                  <Phone className="inline h-4 w-4 mr-2" />
                  Phone Number
                </label>
                <input
                  {...register('phoneNumber', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[+]?[1-9][\d]{0,15}$/,
                      message: 'Invalid phone number',
                    },
                  })}
                  type="tel"
                  disabled={!isEditing}
                  className={`input ${!isEditing ? 'bg-custom-dark/50' : ''} ${
                    errors.phoneNumber ? 'border-red-500' : ''
                  }`}
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-400">{errors.phoneNumber.message}</p>
                )}
              </div>

              {/* Vehicle Registration */}
              <div>
                <label className="block text-sm font-medium text-lightGray mb-2">
                  <Car className="inline h-4 w-4 mr-2" />
                  Vehicle Registration Number
                </label>
                <input
                  {...register('vehicleRegistration', {
                    required: 'Vehicle registration is required',
                    minLength: {
                      value: 2,
                      message: 'Vehicle registration must be at least 2 characters',
                    },
                  })}
                  type="text"
                  disabled={!isEditing}
                  className={`input ${!isEditing ? 'bg-custom-dark/50' : ''} ${
                    errors.vehicleRegistration ? 'border-red-500' : ''
                  }`}
                />
                {errors.vehicleRegistration && (
                  <p className="mt-1 text-sm text-red-400">{errors.vehicleRegistration.message}</p>
                )}
              </div>

              {/* Save Button */}
              {isEditing && (
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary"
                  >
                    {isLoading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Account Information */}
        <div className="space-y-6">
          {/* Account Status */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Account Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Status</span>
                <span className="status-badge status-active">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Role</span>
                <span className="flex items-center text-cyan">
                  <Shield className="h-4 w-4 mr-1" />
                  {user?.role}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Member Since</span>
                <span className="text-lightGray">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              {user?.lastLogin && (
                <div className="flex items-center justify-between">
                  <span className="text-lightGray/70">Last Login</span>
                  <span className="text-lightGray">
                    {new Date(user.lastLogin).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Total Bookings</span>
                <span className="text-lightGray">-</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Active Bookings</span>
                <span className="text-lightGray">-</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lightGray/70">Total Spent</span>
                <span className="text-lightGray">-</span>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Account Actions</h3>
            <div className="space-y-3">
              <button className="btn-outline w-full">
                Change Password
              </button>
              {/* <button className="btn-outline w-full">
                Download Data
              </button> */}
              <button className="btn-outline w-full text-red-400 hover:text-red-300">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
