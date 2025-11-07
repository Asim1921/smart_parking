import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Calendar, Clock, Car, DollarSign } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { bookingsAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const BookingModal = ({ slot, isOpen, onClose, onSuccess }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(1);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();

  // Create booking mutation
  const createBookingMutation = useMutation(
    (bookingData) => bookingsAPI.create(bookingData),
    {
      onSuccess: (response) => {
        toast.success('Booking created successfully!');
        queryClient.invalidateQueries('slots');
        queryClient.invalidateQueries('bookings');
        onSuccess();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to create booking';
        toast.error(message);
        setError('root', { message });
      },
    }
  );

  const onSubmit = (data) => {
    if (!selectedDate || !selectedTime) {
      toast.error('Please select date and time');
      return;
    }

    const startTime = new Date(`${selectedDate}T${selectedTime}`);
    const now = new Date();

    if (startTime <= now) {
      toast.error('Start time must be in the future');
      return;
    }

    const bookingData = {
      slotId: slot._id,
      startTime: startTime.toISOString(),
      duration: parseInt(duration),
      vehicleRegistration: data.vehicleRegistration || user.vehicleRegistration,
    };

    createBookingMutation.mutate(bookingData);
  };

  const calculateTotal = () => {
    return duration * 5; // $5 per hour
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 7);
    return maxDate.toISOString().split('T')[0];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-custom-darkGray rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
          <h2 className="text-xl font-semibold text-lightGray">Book Parking Slot</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
          >
            <X className="h-5 w-5 text-lightGray" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Slot Information */}
          <div className="bg-custom-dark/50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-lightGray mb-2">Selected Slot</h3>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-cyan/20 rounded-lg flex items-center justify-center">
                <Car className="h-6 w-6 text-cyan" />
              </div>
              <div>
                <p className="font-medium text-lightGray">{slot.slotNumber}</p>
                <p className="text-sm text-lightGray/70">{slot.zone} • {slot.slotType}</p>
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <Calendar className="inline h-4 w-4 mr-2" />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={getMinDate()}
              max={getMaxDate()}
              className="w-full h-10 px-3 py-2 bg-custom-dark border border-custom-darkGray rounded-md text-custom-lightGray focus:outline-none focus:ring-2 focus:ring-custom-cyan focus:border-custom-cyan cursor-pointer"
              style={{
                colorScheme: 'dark'
              }}
              required
            />
          </div>

          {/* Time Selection */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <Clock className="inline h-4 w-4 mr-2" />
              Select Time
            </label>
            <input
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full h-10 px-3 py-2 bg-custom-dark border border-custom-darkGray rounded-md text-custom-lightGray focus:outline-none focus:ring-2 focus:ring-custom-cyan focus:border-custom-cyan cursor-pointer"
              style={{
                colorScheme: 'dark'
              }}
              required
            />
          </div>

          {/* Duration Selection */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              Duration (Hours)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="input"
            >
              {Array.from({ length: 24 }, (_, i) => i + 1).map((hour) => (
                <option key={hour} value={hour}>
                  {hour} {hour === 1 ? 'Hour' : 'Hours'}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Registration */}
          <div>
            <label className="block text-sm font-medium text-lightGray mb-2">
              <Car className="inline h-4 w-4 mr-2" />
              Vehicle Registration
            </label>
            <input
              {...register('vehicleRegistration', {
                required: 'Vehicle registration is required',
              })}
              type="text"
              defaultValue={user?.vehicleRegistration}
              className={`input ${errors.vehicleRegistration ? 'border-red-500' : ''}`}
              placeholder="Enter vehicle registration"
            />
            {errors.vehicleRegistration && (
              <p className="mt-1 text-sm text-red-400">{errors.vehicleRegistration.message}</p>
            )}
          </div>

          {/* Booking Summary */}
          <div className="bg-custom-dark/50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-lightGray mb-3">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-lightGray/70">Slot:</span>
                <span className="text-lightGray">{slot.slotNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Date & Time:</span>
                <span className="text-lightGray">
                  {selectedDate && selectedTime 
                    ? new Date(`${selectedDate}T${selectedTime}`).toLocaleString()
                    : 'Select date and time'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Duration:</span>
                <span className="text-lightGray">{duration} {duration === 1 ? 'Hour' : 'Hours'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Rate:</span>
                <span className="text-lightGray">$5/hour</span>
              </div>
              <div className="flex justify-between border-t border-custom-darkGray/50 pt-2">
                <span className="font-medium text-lightGray">Total:</span>
                <span className="font-bold text-cyan">${calculateTotal()}</span>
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
              Cancel
            </button>
            <button
              type="submit"
              disabled={createBookingMutation.isLoading || !selectedDate || !selectedTime}
              className="btn-primary flex-1"
            >
              {createBookingMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Book Now (${calculateTotal()})
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
