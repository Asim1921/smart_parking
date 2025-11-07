import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { 
  Car, 
  Clock, 
  User, 
  MapPin, 
  Calendar,
  Filter,
  Search,
  X,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { slotsAPI, bookingsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format, differenceInMinutes, differenceInHours, isPast } from 'date-fns';

const AdminSlots = () => {
  const [filterZone, setFilterZone] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Fetch all slots with booking information
  const { data: slotsData, isLoading, error, refetch } = useQuery(
    ['admin-slots', filterZone, filterStatus],
    () => {
      const params = {};
      if (filterZone !== 'all') params.zone = filterZone;
      if (filterStatus !== 'all') {
        if (filterStatus === 'available') {
          params.status = 0;
        } else if (filterStatus === 'occupied') {
          params.status = 1;
        } else if (filterStatus === 'reserved') {
          params.status = 2;
        }
      }
      return slotsAPI.getAll(params).then(res => res.data);
    },
    {
      refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
    }
  );

  // Calculate time remaining for a booking
  const getTimeRemaining = (endTime) => {
    if (!endTime) return null;
    
    const now = new Date();
    const end = new Date(endTime);
    
    if (isPast(end)) {
      return { text: 'Expired', color: 'text-red-400', expired: true };
    }
    
    const minutesLeft = differenceInMinutes(end, now);
    const hoursLeft = differenceInHours(end, now);
    
    if (minutesLeft < 60) {
      return { 
        text: `${minutesLeft}m left`, 
        color: minutesLeft < 15 ? 'text-red-400' : 'text-yellow-400',
        expired: false
      };
    } else {
      return { 
        text: `${hoursLeft}h ${minutesLeft % 60}m left`, 
        color: 'text-green-400',
        expired: false
      };
    }
  };

  // Get status badge styling
  const getStatusBadge = (slot) => {
    if (slot.status === 1) {
      return { text: 'Occupied', color: 'bg-red-500/20 text-red-400 border-red-500/50' };
    } else if (slot.isReserved) {
      return { text: 'Reserved', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' };
    } else {
      return { text: 'Available', color: 'bg-green-500/20 text-green-400 border-green-500/50' };
    }
  };

  // Filter slots based on search term
  const filteredSlots = slotsData?.slots?.filter(slot => {
    if (!searchTerm) return true;
    
    const search = searchTerm.toLowerCase();
    return (
      slot.slotNumber.toString().includes(search) ||
      slot.zone.toLowerCase().includes(search) ||
      slot.slotType.toLowerCase().includes(search) ||
      slot.activeBooking?.vehicleRegistration?.toLowerCase().includes(search)
    );
  }) || [];

  const zones = ['all', 'A', 'B', 'C', 'D', 'E'];
  const statuses = ['all', 'available', 'occupied', 'reserved'];

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70">Failed to load slots data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-lightGray">Manage Parking Slots</h1>
        <p className="text-lightGray/70 mt-1">
          Monitor and manage all parking slots in real-time
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-lightGray/70">Total Slots</p>
              <p className="text-2xl font-bold text-lightGray">{slotsData?.total || 0}</p>
            </div>
            <Car className="h-8 w-8 text-blue-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-lightGray/70">Available</p>
              <p className="text-2xl font-bold text-green-400">{slotsData?.available || 0}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-lightGray/70">Occupied</p>
              <p className="text-2xl font-bold text-red-400">{slotsData?.occupied || 0}</p>
            </div>
            <XCircle className="h-8 w-8 text-red-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-lightGray/70">Reserved</p>
              <p className="text-2xl font-bold text-yellow-400">{slotsData?.reserved || 0}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-yellow-400" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-lightGray/50" />
            <input
              type="text"
              placeholder="Search by slot number, zone, vehicle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Zone Filter */}
          <div>
            <select
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
              className="input"
            >
              <option value="all">All Zones</option>
              {zones.filter(z => z !== 'all').map(zone => (
                <option key={zone} value={zone}>Zone {zone}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSlots.map((slot) => {
          const statusBadge = getStatusBadge(slot);
          const timeRemaining = slot.activeBooking ? getTimeRemaining(slot.activeBooking.endTime) : null;

          return (
            <div
              key={slot._id}
              className="card hover:border-cyan transition-all duration-200 cursor-pointer"
              onClick={() => setSelectedSlot(slot)}
            >
              {/* Slot Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Car className="h-5 w-5 text-cyan" />
                  <h3 className="text-lg font-semibold text-lightGray">
                    Slot {slot.slotNumber}
                  </h3>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusBadge.color}`}>
                  {statusBadge.text}
                </span>
              </div>

              {/* Slot Details */}
              <div className="space-y-2">
                <div className="flex items-center text-sm text-lightGray/70">
                  <MapPin className="h-4 w-4 mr-2" />
                  Zone {slot.zone} • {slot.slotType}
                </div>

                {/* Active Booking Info */}
                {slot.activeBooking && (
                  <>
                    <div className="border-t border-custom-darkGray/50 pt-2 mt-2">
                      <div className="flex items-center text-sm text-lightGray/70 mb-1">
                        <User className="h-4 w-4 mr-2" />
                        Vehicle: <span className="text-lightGray ml-1">{slot.activeBooking.vehicleRegistration}</span>
                      </div>
                      
                      <div className="flex items-center text-sm text-lightGray/70 mb-1">
                        <Calendar className="h-4 w-4 mr-2" />
                        Ref: <span className="text-cyan ml-1">{slot.activeBooking.reference}</span>
                      </div>

                      {timeRemaining && (
                        <div className="flex items-center text-sm">
                          <Clock className="h-4 w-4 mr-2 text-lightGray/70" />
                          <span className={`font-medium ${timeRemaining.color}`}>
                            {timeRemaining.text}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Empty slot message */}
                {!slot.activeBooking && slot.status === 0 && (
                  <div className="text-sm text-lightGray/50 italic">
                    No active booking
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredSlots.length === 0 && (
        <div className="text-center py-12">
          <Car className="h-16 w-16 text-lightGray/30 mx-auto mb-4" />
          <p className="text-lightGray/70">No slots found matching your filters</p>
        </div>
      )}

      {/* Slot Detail Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-custom-darkGray rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
              <h2 className="text-xl font-semibold text-lightGray">
                Slot {selectedSlot.slotNumber} Details
              </h2>
              <button
                onClick={() => setSelectedSlot(null)}
                className="p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
              >
                <X className="h-5 w-5 text-lightGray" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-medium text-lightGray mb-3">Basic Information</h3>
                <div className="bg-custom-dark/50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-lightGray/70">Slot Number:</span>
                    <span className="text-lightGray font-medium">{selectedSlot.slotNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-lightGray/70">Zone:</span>
                    <span className="text-lightGray font-medium">{selectedSlot.zone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-lightGray/70">Type:</span>
                    <span className="text-lightGray font-medium capitalize">{selectedSlot.slotType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-lightGray/70">Status:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(selectedSlot).color}`}>
                      {getStatusBadge(selectedSlot).text}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Booking Details */}
              {selectedSlot.activeBooking && (
                <div>
                  <h3 className="text-lg font-medium text-lightGray mb-3">Active Booking</h3>
                  <div className="bg-custom-dark/50 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-lightGray/70">Booking Reference:</span>
                      <span className="text-cyan font-medium">{selectedSlot.activeBooking.reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-lightGray/70">Vehicle Registration:</span>
                      <span className="text-lightGray font-medium">{selectedSlot.activeBooking.vehicleRegistration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-lightGray/70">Start Time:</span>
                      <span className="text-lightGray font-medium">
                        {format(new Date(selectedSlot.activeBooking.startTime), 'PPp')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-lightGray/70">End Time:</span>
                      <span className="text-lightGray font-medium">
                        {format(new Date(selectedSlot.activeBooking.endTime), 'PPp')}
                      </span>
                    </div>
                    {(() => {
                      const timeLeft = getTimeRemaining(selectedSlot.activeBooking.endTime);
                      return timeLeft && (
                        <div className="flex justify-between items-center pt-2 border-t border-custom-darkGray/50">
                          <span className="text-lightGray/70">Time Remaining:</span>
                          <span className={`font-bold text-lg ${timeLeft.color}`}>
                            {timeLeft.text}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* No Active Booking */}
              {!selectedSlot.activeBooking && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <p className="text-blue-400 text-center">
                    This slot has no active booking at the moment
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end p-6 border-t border-custom-darkGray/50">
              <button
                onClick={() => setSelectedSlot(null)}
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

export default AdminSlots;

