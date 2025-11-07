import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, AlertTriangle, Upload, Camera, FileText } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { reportsAPI, uploadAPI } from '../utils/api';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const MisuseReportModal = ({ booking, isOpen, onClose, onSuccess }) => {
  const [selectedCategory, setSelectedCategory] = useState('unauthorized_parking');
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm();

  // Create misuse report mutation
  const createReportMutation = useMutation(
    (reportData) => reportsAPI.create(reportData),
    {
      onSuccess: (response) => {
        toast.success('Misuse report submitted successfully!');
        queryClient.invalidateQueries('my-reports');
        queryClient.invalidateQueries('admin-reports');
        onSuccess();
        handleClose();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to submit misuse report';
        toast.error(message);
        setError('root', { message });
      },
    }
  );

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(null);
    setSelectedCategory('unauthorized_parking');
    setSelectedPriority('medium');
    onClose();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size must be less than 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    const reportData = {
      bookingId: booking._id,
      slotId: booking.slotId._id,
      description: data.description,
      category: selectedCategory,
      priority: selectedPriority,
    };

    // If image is selected, upload it first
    if (imageFile) {
      try {
        const uploadResponse = await uploadAPI.uploadImage(imageFile);
        reportData.imageUrl = uploadResponse.data.imageUrl;
      } catch (error) {
        toast.error('Failed to upload image. Please try again.');
        return;
      }
    }

    createReportMutation.mutate(reportData);
  };

  const categories = [
    { value: 'unauthorized_parking', label: 'Unauthorized Parking' },
    { value: 'damage', label: 'Vehicle Damage' },
    { value: 'blocking', label: 'Blocking Other Slots' },
    { value: 'other', label: 'Other' },
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'text-green-400' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-400' },
    { value: 'high', label: 'High', color: 'text-orange-400' },
    { value: 'urgent', label: 'Urgent', color: 'text-red-400' },
  ];

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-custom-darkGray rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
          <h2 className="text-xl font-semibold text-lightGray">Report Misuse</h2>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
          >
            <X className="h-5 w-5 text-lightGray" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Booking Information */}
          <div className="bg-custom-dark/50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-lightGray mb-2">Booking Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-lightGray/70">Slot Number</p>
                <p className="text-lightGray font-medium">{booking.slotNumber}</p>
              </div>
              <div>
                <p className="text-lightGray/70">Location</p>
                <p className="text-lightGray font-medium">
                  {booking.slotId?.zone} • {booking.slotId?.slotType}
                </p>
              </div>
              <div>
                <p className="text-lightGray/70">Date & Time</p>
                <p className="text-lightGray font-medium">
                  {new Date(booking.startTime).toLocaleDateString()} {new Date(booking.startTime).toLocaleTimeString()}
                </p>
              </div>
              <div>
                <p className="text-lightGray/70">Vehicle</p>
                <p className="text-lightGray font-medium">{booking.vehicleRegistration}</p>
              </div>
            </div>
          </div>

          {/* Report Category */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <AlertTriangle className="inline h-4 w-4 mr-2" />
              Report Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => setSelectedCategory(category.value)}
                  className={`p-3 rounded-lg border-2 transition-colors text-left ${
                    selectedCategory === category.value
                      ? 'border-cyan bg-cyan/10 text-cyan'
                      : 'border-custom-darkGray/50 hover:border-custom-darkGray text-lightGray'
                  }`}
                >
                  <div className="text-sm font-medium">{category.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Priority Level */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              Priority Level
            </label>
            <div className="flex space-x-2">
              {priorities.map((priority) => (
                <button
                  key={priority.value}
                  type="button"
                  onClick={() => setSelectedPriority(priority.value)}
                  className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                    selectedPriority === priority.value
                      ? 'border-cyan bg-cyan/10 text-cyan'
                      : 'border-custom-darkGray/50 hover:border-custom-darkGray text-lightGray'
                  }`}
                >
                  <span className={`text-sm font-medium ${priority.color}`}>
                    {priority.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <FileText className="inline h-4 w-4 mr-2" />
              Description
            </label>
            <textarea
              {...register('description', {
                required: 'Description is required',
                minLength: {
                  value: 10,
                  message: 'Description must be at least 10 characters',
                },
                maxLength: {
                  value: 1000,
                  message: 'Description cannot exceed 1000 characters',
                },
              })}
              rows={4}
              className={`input ${errors.description ? 'border-red-500' : ''}`}
              placeholder="Please provide a detailed description of the misuse incident..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <Camera className="inline h-4 w-4 mr-2" />
              Evidence Photo (Optional)
            </label>
            <div className="space-y-4">
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-custom-darkGray/50 border-dashed rounded-lg cursor-pointer hover:bg-custom-darkGray/50 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-lightGray/50" />
                    <p className="mb-2 text-sm text-lightGray/70">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-lightGray/50">PNG, JPG, GIF up to 5MB</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-400 font-medium">Important Notice</p>
                <p className="text-sm text-lightGray/70 mt-1">
                  False reports may result in account suspension. Please ensure your report is accurate and truthful.
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {errors.root && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <p className="text-sm text-red-400">{errors.root.message}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createReportMutation.isLoading}
              className="btn-primary flex-1"
            >
              {createReportMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Submit Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MisuseReportModal;
