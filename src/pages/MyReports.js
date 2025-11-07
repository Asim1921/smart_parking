import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Filter,
  Eye,
  Calendar,
  X
} from 'lucide-react';
import { reportsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';

const MyReports = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { data: reportsData, isLoading, error } = useQuery(
    ['my-reports', statusFilter, page],
    () => reportsAPI.getMyReports({ 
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
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-400" />;
      case 'under_review':
        return <AlertTriangle className="h-5 w-5 text-blue-400" />;
      case 'resolved':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'invalid':
        return <XCircle className="h-5 w-5 text-red-400" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "status-badge";
    switch (status) {
      case 'pending':
        return `${baseClasses} status-pending`;
      case 'under_review':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'resolved':
        return `${baseClasses} status-resolved`;
      case 'invalid':
        return `${baseClasses} status-invalid`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'unauthorized_parking':
        return 'Unauthorized Parking';
      case 'damage':
        return 'Vehicle Damage';
      case 'blocking':
        return 'Blocking Other Slots';
      case 'other':
        return 'Other';
      default:
        return category;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low':
        return 'text-green-400';
      case 'medium':
        return 'text-yellow-400';
      case 'high':
        return 'text-orange-400';
      case 'urgent':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setIsDetailModalOpen(true);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70">Failed to load reports</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-lightGray">My Reports</h1>
          <p className="text-lightGray/70 mt-1">
            View and track your submitted misuse reports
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
            <option value="all">All Reports</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="resolved">Resolved</option>
            <option value="invalid">Invalid</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : reportsData?.reports?.length > 0 ? (
        <div className="space-y-4">
          {reportsData.reports.map((report) => (
            <div key={report._id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-cyan/20 rounded-lg">
                    {getStatusIcon(report.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-lightGray">
                        Slot {report.slotNumber}
                      </h3>
                      <span className={getStatusBadge(report.status)}>
                        {report.status.replace('_', ' ')}
                      </span>
                      <span className={`text-sm font-medium ${getPriorityColor(report.priority)}`}>
                        {report.priority}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          Reported: {format(new Date(report.reportedAt), 'MMM dd, yyyy HH:mm')}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          Category: {getCategoryLabel(report.category)}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-lightGray/70 mt-3 text-sm line-clamp-2">
                      {report.description}
                    </p>
                    
                    {report.adminNotes && (
                      <div className="mt-3 p-3 bg-custom-dark/50 rounded-lg">
                        <p className="text-sm font-medium text-lightGray mb-1">Admin Response:</p>
                        <p className="text-sm text-lightGray/70">{report.adminNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <div className="text-right text-sm">
                    <p className="text-lightGray/70">Report ID</p>
                    <p className="font-mono text-cyan">{report._id.slice(-8)}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleViewDetails(report)}
                      className="btn-ghost btn-sm"
                    >
                      <Eye className="h-4 w-4 mr-1" />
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
          <AlertTriangle className="h-12 w-12 text-lightGray/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-lightGray mb-2">No reports found</h3>
          <p className="text-lightGray/70 mb-4">
            {statusFilter === 'all' 
              ? "You haven't submitted any misuse reports yet."
              : `No ${statusFilter} reports found.`
            }
          </p>
          <a href="/bookings" className="btn-primary">
            View My Bookings
          </a>
        </div>
      )}

      {/* Pagination */}
      {reportsData?.pagination && reportsData.pagination.pages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="btn-outline btn-sm"
          >
            Previous
          </button>
          
          <span className="flex items-center px-4 py-2 text-sm text-lightGray">
            Page {page} of {reportsData.pagination.pages}
          </span>
          
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === reportsData.pagination.pages}
            className="btn-outline btn-sm"
          >
            Next
          </button>
        </div>
      )}

      {/* Report Detail Modal */}
      {isDetailModalOpen && selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-custom-darkGray rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
              <h2 className="text-xl font-semibold text-lightGray">Report Details</h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
              >
                <X className="h-5 w-5 text-lightGray" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Report Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Report Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-lightGray/70">Report ID</p>
                      <p className="font-mono text-cyan">{selectedReport._id.slice(-8)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Slot Number</p>
                      <p className="text-lightGray font-medium">{selectedReport.slotNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Category</p>
                      <p className="text-lightGray">{getCategoryLabel(selectedReport.category)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Priority</p>
                      <p className={`font-medium ${getPriorityColor(selectedReport.priority)}`}>
                        {selectedReport.priority.charAt(0).toUpperCase() + selectedReport.priority.slice(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Status</p>
                      <span className={getStatusBadge(selectedReport.status)}>
                        {selectedReport.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Reported At</p>
                      <p className="text-lightGray">{format(new Date(selectedReport.reportedAt), 'PPpp')}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Booking Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-lightGray/70">Booking Reference</p>
                      <p className="font-mono text-cyan">{selectedReport.bookingId?.bookingReference}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Start Time</p>
                      <p className="text-lightGray">{format(new Date(selectedReport.bookingId?.startTime), 'PPpp')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">End Time</p>
                      <p className="text-lightGray">{format(new Date(selectedReport.bookingId?.endTime), 'PPpp')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-lightGray/70">Vehicle Registration</p>
                      <p className="text-lightGray">{selectedReport.bookingId?.vehicleRegistration}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-medium text-lightGray mb-3">Description</h3>
                <div className="bg-custom-dark/50 rounded-lg p-4">
                  <p className="text-lightGray">{selectedReport.description}</p>
                </div>
              </div>

              {/* Image */}
              {selectedReport.imageUrl && (
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Evidence Photo</h3>
                  <div className="bg-custom-dark/50 rounded-lg p-4">
                    <img
                      src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${selectedReport.imageUrl}`}
                      alt="Evidence"
                      className="w-full h-48 object-cover rounded-lg"
                      onLoad={(e) => {
                        console.log('✅ Image loaded successfully:', e.target.src);
                      }}
                      onError={(e) => {
                        console.error('❌ Image load error:', e.target.src);
                        console.error('ImageUrl from DB:', selectedReport.imageUrl);
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              {selectedReport.adminNotes && (
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Admin Notes</h3>
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                    <p className="text-lightGray">{selectedReport.adminNotes}</p>
                  </div>
                </div>
              )}

              {/* Resolution Info */}
              {selectedReport.resolvedAt && (
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Resolution Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-lightGray/70">Resolved At</p>
                      <p className="text-lightGray">{format(new Date(selectedReport.resolvedAt), 'PPpp')}</p>
                    </div>
                    {selectedReport.resolvedBy && (
                      <div>
                        <p className="text-sm text-lightGray/70">Resolved By</p>
                        <p className="text-lightGray">{selectedReport.resolvedBy.fullName}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end p-6 border-t border-custom-darkGray/50">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReports;
