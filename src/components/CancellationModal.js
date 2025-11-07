import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, AlertTriangle, DollarSign, Clock, Info } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { bookingsAPI } from '../utils/api';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';
import { format, differenceInHours } from 'date-fns';

const CancellationModal = ({ booking, isOpen, onClose, onSuccess }) => {
  const [feeInfo, setFeeInfo] = useState(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();

  // Calculate cancellation fee
  React.useEffect(() => {
    if (booking && isOpen) {
      const now = new Date();
      const startTime = new Date(booking.startTime);
      const hoursUntilStart = differenceInHours(startTime, now);

      let feePercentage = 0;
      let feeAmount = 0;

      if (hoursUntilStart > 24) {
        feePercentage = 0;
        feeAmount = 0;
      } else if (hoursUntilStart > 12) {
        feePercentage = 50;
        feeAmount = booking.totalAmount * 0.5;
      } else {
        feePercentage = 100;
        feeAmount = booking.totalAmount;
      }

      setFeeInfo({
        hoursUntilStart,
        feePercentage,
        feeAmount,
        refundAmount: booking.totalAmount - feeAmount,
      });
    }
  }, [booking, isOpen]);

  // Cancel booking mutation
  const cancelBookingMutation = useMutation(
    (data) => bookingsAPI.cancel(booking._id, data),
    {
      onSuccess: (response) => {
        toast.success('Booking cancelled successfully!');
        queryClient.invalidateQueries('my-bookings');
        queryClient.invalidateQueries('slots');
        onSuccess();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to cancel booking';
        toast.error(message);
        setError('root', { message });
      },
    }
  );

  const onSubmit = (data) => {
    cancelBookingMutation.mutate({
      reason: data.reason,
    });
  };

  const getFeePolicy = () => {
    if (!feeInfo) return '';
    
    if (feeInfo.feePercentage === 0) {
      return 'Free cancellation - more than 24 hours before start time';
    } else if (feeInfo.feePercentage === 50) {
      return '50% cancellation fee - 12-24 hours before start time';
    } else {
      return '100% cancellation fee - less than 12 hours before start time';
    }
  };

  const getFeeColor = () => {
    if (!feeInfo) return 'text-gray-400';
    
    if (feeInfo.feePercentage === 0) return 'text-green-400';
    if (feeInfo.feePercentage === 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-custom-darkGray rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
          <h2 className="text-xl font-semibold text-lightGray">Cancel Booking</h2>
          <button
            onClick={onClose}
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
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-lightGray/70">Slot:</span>
                <span className="text-lightGray">{booking.slotNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Date & Time:</span>
                <span className="text-lightGray">
                  {format(new Date(booking.startTime), 'MMM dd, yyyy HH:mm')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Duration:</span>
                <span className="text-lightGray">{booking.duration} hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Total Amount:</span>
                <span className="text-lightGray">${booking.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Cancellation Policy */}
          {feeInfo && (
            <div className="bg-custom-dark/50 rounded-lg p-4">
              <h3 className="text-lg font-medium text-lightGray mb-3">Cancellation Policy</h3>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-lightGray/50" />
                  <span className="text-sm text-lightGray">
                    {feeInfo.hoursUntilStart} hours until start time
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Info className="h-4 w-4 text-lightGray/50" />
                  <span className={`text-sm ${getFeeColor()}`}>
                    {getFeePolicy()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Fee Calculation */}
          {feeInfo && (
            <div className="bg-custom-dark/50 rounded-lg p-4">
              <h3 className="text-lg font-medium text-lightGray mb-3">Fee Calculation</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-lightGray/70">Original Amount:</span>
                  <span className="text-lightGray">${booking.totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-lightGray/70">Cancellation Fee ({feeInfo.feePercentage}%):</span>
                  <span className="text-red-400">-${feeInfo.feeAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-custom-darkGray/50 pt-2">
                  <span className="font-semibold text-lightGray">Refund Amount:</span>
                  <span className={`font-bold ${feeInfo.refundAmount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${feeInfo.refundAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Reason for Cancellation */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              Reason for Cancellation (Optional)
            </label>
            <textarea
              {...register('reason', {
                maxLength: {
                  value: 500,
                  message: 'Reason cannot exceed 500 characters',
                },
              })}
              rows={3}
              className={`input ${errors.reason ? 'border-red-500' : ''}`}
              placeholder="Please provide a reason for cancelling this booking..."
            />
            {errors.reason && (
              <p className="mt-1 text-sm text-red-400">{errors.reason.message}</p>
            )}
          </div>

          {/* Warning */}
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-400 font-medium">Cancellation Warning</p>
                <p className="text-sm text-lightGray/70 mt-1">
                  Once cancelled, this booking cannot be restored. The slot will be immediately available for other users.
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
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Keep Booking
            </button>
            <button
              type="submit"
              disabled={cancelBookingMutation.isLoading}
              className="btn-primary flex-1"
            >
              {cancelBookingMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Cancel Booking
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancellationModal;
