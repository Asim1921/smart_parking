import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  Car, 
  X,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { bookingsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import CancellationModal from '../components/CancellationModal';
import MisuseReportModal from '../components/MisuseReportModal';
import { format } from 'date-fns';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isCancellationModalOpen, setIsCancellationModalOpen] = useState(false);
  const [isMisuseReportModalOpen, setIsMisuseReportModalOpen] = useState(false);

  const { data: bookingData, isLoading, error } = useQuery(
    ['booking', id],
    () => bookingsAPI.getById(id).then(res => res.data),
    {
      enabled: !!id,
    }
  );

  const booking = bookingData?.booking;

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-6 w-6 text-green-400" />;
      case 'completed':
        return <CheckCircle className="h-6 w-6 text-blue-400" />;
      case 'cancelled':
        return <XCircle className="h-6 w-6 text-red-400" />;
      default:
        return <Clock className="h-6 w-6 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "status-badge";
    switch (status) {
      case 'active':
        return `${baseClasses} status-active`;
      case 'completed':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'cancelled':
        return `${baseClasses} status-cancelled`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const canCancel = () => {
    if (!booking || booking.status !== 'active') return false;
    const now = new Date();
    const startTime = new Date(booking.startTime);
    return startTime > now;
  };

  const handleCancellationSuccess = () => {
    setIsCancellationModalOpen(false);
    navigate('/bookings');
  };

  const handleMisuseReportSuccess = () => {
    setIsMisuseReportModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70 mb-4">Booking not found</p>
          <button
            onClick={() => navigate('/bookings')}
            className="btn-primary"
          >
            Back to Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/bookings')}
          className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-lightGray" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-lightGray">Booking Details</h1>
          <p className="text-lightGray/70 mt-1">
            Booking reference: {booking.bookingReference}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Status */}
          <div className="card">
            <div className="flex items-center space-x-4">
              {getStatusIcon(booking.status)}
              <div>
                <h2 className="text-xl font-semibold text-lightGray">Booking Status</h2>
                <span className={getStatusBadge(booking.status)}>
                  {booking.status}
                </span>
              </div>
            </div>
          </div>

          {/* Slot Information */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Parking Slot</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-cyan/20 rounded-lg">
                  <Car className="h-6 w-6 text-cyan" />
                </div>
                <div>
                  <p className="text-sm text-lightGray/70">Slot Number</p>
                  <p className="text-lg font-semibold text-lightGray">{booking.slotNumber}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-cyan/20 rounded-lg">
                  <MapPin className="h-6 w-6 text-cyan" />
                </div>
                <div>
                  <p className="text-sm text-lightGray/70">Location</p>
                  <p className="text-lg font-semibold text-lightGray">
                    {booking.slotId?.zone} • {booking.slotId?.slotType}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Booking Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-lightGray/50" />
                  <div>
                    <p className="text-sm text-lightGray/70">Date</p>
                    <p className="text-lightGray">
                      {format(new Date(booking.startTime), 'EEEE, MMMM dd, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-lightGray/50" />
                  <div>
                    <p className="text-sm text-lightGray/70">Time</p>
                    <p className="text-lightGray">
                      {format(new Date(booking.startTime), 'HH:mm')} - {format(new Date(booking.endTime), 'HH:mm')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-lightGray/70">Duration</p>
                  <p className="text-lightGray">
                    {booking.duration} {booking.duration === 1 ? 'Hour' : 'Hours'}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-lightGray/70">Vehicle</p>
                  <p className="text-lightGray">{booking.vehicleRegistration}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Payment Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-lightGray/70">Rate per hour</span>
                <span className="text-lightGray">$5.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-lightGray/70">Duration</span>
                <span className="text-lightGray">{booking.duration} hours</span>
              </div>
              {booking.cancellationFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-lightGray/70">Cancellation Fee</span>
                  <span className="text-red-400">-${booking.cancellationFee}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-custom-darkGray/50 pt-3">
                <span className="font-semibold text-lightGray">Total Amount</span>
                <span className="font-bold text-cyan">${booking.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Actions</h3>
            <div className="space-y-3">
              {canCancel() && (
                <button 
                  onClick={() => setIsCancellationModalOpen(true)}
                  className="btn-outline w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel Booking
                </button>
              )}
              
              {booking.status === 'active' && (
                <button 
                  onClick={() => setIsMisuseReportModalOpen(true)}
                  className="btn-outline w-full"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Report Misuse
                </button>
              )}
              
              <button className="btn-ghost w-full">
                Download Receipt
              </button>
            </div>
          </div>

          {/* Booking Timeline */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Timeline</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-3 h-3 bg-green-400 rounded-full mt-1"></div>
                <div>
                  <p className="text-sm font-medium text-lightGray">Booking Created</p>
                  <p className="text-xs text-lightGray/70">
                    {format(new Date(booking.createdAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>
              
              {booking.status === 'completed' && (
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-blue-400 rounded-full mt-1"></div>
                  <div>
                    <p className="text-sm font-medium text-lightGray">Booking Completed</p>
                    <p className="text-xs text-lightGray/70">
                      {format(new Date(booking.endTime), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
              
              {booking.status === 'cancelled' && (
                <div className="flex items-start space-x-3">
                  <div className="w-3 h-3 bg-red-400 rounded-full mt-1"></div>
                  <div>
                    <p className="text-sm font-medium text-lightGray">Booking Cancelled</p>
                    <p className="text-xs text-lightGray/70">
                      {format(new Date(booking.updatedAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contact Support */}
          <div className="card">
            <h3 className="text-lg font-semibold text-lightGray mb-4">Need Help?</h3>
            <p className="text-sm text-lightGray/70 mb-4">
              Having issues with your booking? Contact our support team.
            </p>
            <button className="btn-outline w-full">
              Contact Support
            </button>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {isCancellationModalOpen && booking && (
        <CancellationModal
          booking={booking}
          isOpen={isCancellationModalOpen}
          onClose={() => setIsCancellationModalOpen(false)}
          onSuccess={handleCancellationSuccess}
        />
      )}

      {/* Misuse Report Modal */}
      {isMisuseReportModalOpen && booking && (
        <MisuseReportModal
          booking={booking}
          isOpen={isMisuseReportModalOpen}
          onClose={() => setIsMisuseReportModalOpen(false)}
          onSuccess={handleMisuseReportSuccess}
        />
      )}
    </div>
  );
};

export default BookingDetails;
