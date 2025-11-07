import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Filter,
  Eye,
  Calendar,
  User,
  Car,
  Flag
} from 'lucide-react';
import { reportsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const queryClient = useQueryClient();

  const { data: reportsData, isLoading, error } = useQuery(
    ['admin-reports', statusFilter, priorityFilter, page],
    () => reportsAPI.getAll({ 
      status: statusFilter !== 'all' ? statusFilter : undefined,
      priority: priorityFilter !== 'all' ? priorityFilter : undefined,
      page,
      limit: 10
    }).then(res => res.data),
    {
      keepPreviousData: true,
    }
  );

  // Update report status mutation
  const updateStatusMutation = useMutation(
    ({ reportId, status, notes }) => reportsAPI.updateStatus(reportId, { status, adminNotes: notes }),
    {
      onSuccess: () => {
        toast.success('Report status updated successfully!');
        queryClient.invalidateQueries('admin-reports');
        queryClient.invalidateQueries('my-reports');
        setIsDetailModalOpen(false);
        setSelectedReport(null);
        setAdminNotes('');
        setNewStatus('');
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to update report status';
        toast.error(message);
      },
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
    setAdminNotes(report.adminNotes || '');
    setNewStatus(report.status);
    setIsDetailModalOpen(true);
  };

  const handleUpdateStatus = () => {
    if (!selectedReport || !newStatus) return;
    
    updateStatusMutation.mutate({
      reportId: selectedReport._id,
      status: newStatus,
      notes: adminNotes,
    });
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
          <h1 className="text-3xl font-bold text-lightGray">Misuse Reports</h1>
          <p className="text-lightGray/70 mt-1">
            Review and manage misuse reports from users
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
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
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="resolved">Resolved</option>
              <option value="invalid">Invalid</option>
            </select>
            
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              className="input py-2"
            >
              <option value="all">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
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
                        <User className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          Reporter: {report.reporterId?.fullName}
                        </span>
                      </div>
                      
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
                      
                      <div className="flex items-center space-x-2">
                        <Car className="h-4 w-4 text-lightGray/50" />
                        <span className="text-lightGray/70">
                          Vehicle: {report.bookingId?.vehicleRegistration}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-lightGray/70 mt-3 text-sm line-clamp-2">
                      {report.description}
                    </p>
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
                      className="btn-outline btn-sm"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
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
          <p className="text-lightGray/70">
            No misuse reports match your current filters.
          </p>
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
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-lightGray">Report Details</h2>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
                >
                  <XCircle className="h-5 w-5 text-lightGray" />
                </button>
              </div>

              {/* Report Information */}
              <div className="bg-custom-dark/50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-lightGray mb-3">Report Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-lightGray/70">Slot Number</p>
                    <p className="text-lightGray font-medium">{selectedReport.slotNumber}</p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Category</p>
                    <p className="text-lightGray font-medium">{getCategoryLabel(selectedReport.category)}</p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Priority</p>
                    <p className={`font-medium ${getPriorityColor(selectedReport.priority)}`}>
                      {selectedReport.priority}
                    </p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Status</p>
                    <span className={getStatusBadge(selectedReport.status)}>
                      {selectedReport.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reporter Information */}
              <div className="bg-custom-dark/50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-lightGray mb-3">Reporter Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-lightGray/70">Name</p>
                    <p className="text-lightGray font-medium">{selectedReport.reporterId?.fullName}</p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Email</p>
                    <p className="text-lightGray font-medium">{selectedReport.reporterId?.email}</p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Phone</p>
                    <p className="text-lightGray font-medium">{selectedReport.reporterId?.phoneNumber}</p>
                  </div>
                  <div>
                    <p className="text-lightGray/70">Reported At</p>
                    <p className="text-lightGray font-medium">
                      {format(new Date(selectedReport.reportedAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-medium text-lightGray mb-2">Description</h3>
                <div className="bg-custom-dark/50 rounded-lg p-4">
                  <p className="text-lightGray">{selectedReport.description}</p>
                </div>
              </div>

              {/* Image Evidence */}
              {selectedReport.imageUrl && (
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-2">Evidence</h3>
                  <div className="bg-custom-dark/50 rounded-lg p-4">
                    <img
                      src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${selectedReport.imageUrl}`}
                      alt="Report evidence"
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
              <div>
                <h3 className="text-lg font-medium text-lightGray mb-2">Admin Notes</h3>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="input"
                  placeholder="Add admin notes or response..."
                />
              </div>

              {/* Status Update */}
              <div>
                <h3 className="text-lg font-medium text-lightGray mb-2">Update Status</h3>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input"
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="resolved">Resolved</option>
                  <option value="invalid">Invalid</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex space-x-4">
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Close
                </button>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updateStatusMutation.isLoading}
                  className="btn-primary flex-1"
                >
                  {updateStatusMutation.isLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Flag className="h-4 w-4 mr-2" />
                      Update Status
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;
