import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Car, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter
} from 'lucide-react';
import { bookingsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import CancellationModal from '../components/CancellationModal';
import MisuseReportModal from '../components/MisuseReportModal';
import { format, isAfter, isBefore } from 'date-fns';

const MyBookings = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isCancellationModalOpen, setIsCancellationModalOpen] = useState(false);
  const [isMisuseReportModalOpen, setIsMisuseReportModalOpen] = useState(false);

  const { data: bookingsData, isLoading, error } = useQuery(
    ['my-bookings', statusFilter, page],
    () => bookingsAPI.getMyBookings({ 
      status: statusFilter !== 'all' ? statusFilter : undefined,
      page,
      limit: 10
    }).then(res => res.data),
    {
      keepPreviousData: true,
    }
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-blue-400" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-400" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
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

  const canCancel = (booking) => {
    if (booking.status !== 'active') return false;
    const now = new Date();
    const startTime = new Date(booking.startTime);
    return isAfter(startTime, now);
  };

  const handleCancelBooking = (booking) => {
    setSelectedBooking(booking);
    setIsCancellationModalOpen(true);
  };

  const handleCancellationSuccess = () => {
    setIsCancellationModalOpen(false);
    setSelectedBooking(null);
  };

  const handleReportMisuse = (booking) => {
    setSelectedBooking(booking);
    setIsMisuseReportModalOpen(true);
  };

  const handleMisuseReportSuccess = () => {
    setIsMisuseReportModalOpen(false);
    setSelectedBooking(null);
  };


  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70">Failed to load bookings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-lightGray">My Bookings</h1>
          <p className="text-lightGray/70 mt-1">
            Manage your parking reservations
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-lightGray/50" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input py-2"
          >
            <option value="all">All Bookings</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : bookingsData?.bookings?.length > 0 ? (
        <div className="space-y-4">
          {bookingsData.bookings.map((booking) => (
            <div key={booking._id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-cyan/20 rounded-lg">
                    {getStatusIcon(booking.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-lightGray">
                        Slot {booking.slotNumber}
                      </h3>
                      <span className={getStatusBadge(booking.status)}>
                        {booking.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          {format(new Date(booking.startTime), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          {format(new Date(booking.startTime), 'HH:mm')} - {format(new Date(booking.endTime), 'HH:mm')}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          {booking.slotId?.zone} • {booking.slotId?.slotType}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Car className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          {booking.vehicleRegistration}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center space-x-4 text-sm">
                      <span className="text-lightGray/70">
                        Duration: {booking.duration} {booking.duration === 1 ? 'hour' : 'hours'}
                      </span>
                      <span className="text-cyan font-medium">
                        Total: ${booking.totalAmount}
                      </span>
                      {booking.cancellationFee > 0 && (
                        <span className="text-red-400">
                          Cancellation Fee: ${booking.cancellationFee}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <div className="text-right text-sm">
                    <p className="text-lightGray/70">Booking ID</p>
                    <p className="font-mono text-cyan">{booking.bookingReference}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    {canCancel(booking) && (
                      <button 
                        onClick={() => handleCancelBooking(booking)}
                        className="btn-outline btn-sm"
                      >
                        Cancel
                      </button>
                    )}
                    {booking.status === 'active' && (
                      <button 
                        onClick={() => handleReportMisuse(booking)}
                        className="btn-outline btn-sm"
                      >
                        <AlertTriangle className="h-4 w-4 mr-1" />
                        Report Misuse
                      </button>
                    )}
                    <button 
                      onClick={() => navigate(`/bookings/${booking._id}`)}
                      className="btn-ghost btn-sm"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-lightGray/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-lightGray mb-2">No bookings found</h3>
          <p className="text-lightGray/70 mb-4">
            {statusFilter === 'all' 
              ? "You haven't made any bookings yet."
              : `No ${statusFilter} bookings found.`
            }
          </p>
          <a href="/dashboard" className="btn-primary">
            Book a Slot
          </a>
        </div>
      )}

      {/* Pagination */}
      {bookingsData?.pagination && bookingsData.pagination.pages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="btn-outline btn-sm"
          >
            Previous
          </button>
          
          <span className="flex items-center px-4 py-2 text-sm text-lightGray">
            Page {page} of {bookingsData.pagination.pages}
          </span>
          
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === bookingsData.pagination.pages}
            className="btn-outline btn-sm"
          >
            Next
          </button>
        </div>
      )}

      {/* Cancellation Modal */}
      {isCancellationModalOpen && selectedBooking && (
        <CancellationModal
          booking={selectedBooking}
          isOpen={isCancellationModalOpen}
          onClose={() => {
            setIsCancellationModalOpen(false);
            setSelectedBooking(null);
          }}
          onSuccess={handleCancellationSuccess}
        />
      )}

      {/* Misuse Report Modal */}
      {isMisuseReportModalOpen && selectedBooking && (
        <MisuseReportModal
          booking={selectedBooking}
          isOpen={isMisuseReportModalOpen}
          onClose={() => {
            setIsMisuseReportModalOpen(false);
            setSelectedBooking(null);
          }}
          onSuccess={handleMisuseReportSuccess}
        />
      )}
    </div>
  );
};

export default MyBookings;
