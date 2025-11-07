import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { 
  MapPin, 
  Filter, 
  Search, 
  RefreshCw, 
  Car, 
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { slotsAPI } from '../utils/api';
import { useSocket } from '../contexts/SocketContext';
import LoadingSpinner from '../components/LoadingSpinner';
import SlotCard from '../components/SlotCard';
import BookingModal from '../components/BookingModal';

const Dashboard = () => {
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const { onEvent, offEvent } = useSocket();

  // Fetch slots data
  const { 
    data: slotsData, 
    isLoading, 
    error, 
    refetch 
  } = useQuery(
    ['slots', selectedZone, selectedType],
    () => slotsAPI.getAll({ 
      zone: selectedZone !== 'all' ? selectedZone : undefined,
      slotType: selectedType !== 'all' ? selectedType : undefined
    }).then(res => res.data),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  // Listen for real-time slot updates
  useEffect(() => {
    const handleSlotUpdate = () => {
      refetch();
    };

    onEvent('slot-status-updated', handleSlotUpdate);
    onEvent('slot-simulation-update', handleSlotUpdate);
    onEvent('booking-created', handleSlotUpdate);
    onEvent('booking-cancelled', handleSlotUpdate);

    return () => {
      offEvent('slot-status-updated', handleSlotUpdate);
      offEvent('slot-simulation-update', handleSlotUpdate);
      offEvent('booking-created', handleSlotUpdate);
      offEvent('booking-cancelled', handleSlotUpdate);
    };
  }, [onEvent, offEvent, refetch]);

  const handleSlotClick = (slot) => {
    if (slot.status === 0 && !slot.isReserved) {
      setSelectedSlot(slot);
      setIsBookingModalOpen(true);
    }
  };

  const handleBookingSuccess = () => {
    setIsBookingModalOpen(false);
    setSelectedSlot(null);
    refetch();
  };

  const filteredSlots = slotsData?.slots?.filter(slot => {
    const matchesSearch = slot.slotNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const zones = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
  const slotTypes = ['regular', 'handicapped', 'VIP'];

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70">Failed to load parking slots</p>
          <button
            onClick={() => refetch()}
            className="btn-primary mt-4"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-lightGray">Parking Dashboard</h1>
          <p className="text-lightGray/70 mt-1">
            Real-time parking availability and booking
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => refetch()}
            className="btn-outline btn-sm"
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {slotsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-lightGray/70">Available</p>
                <p className="text-2xl font-bold text-lightGray">{slotsData.available}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <XCircle className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-lightGray/70">Occupied</p>
                <p className="text-2xl font-bold text-lightGray">{slotsData.occupied}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-500/20 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-lightGray/70">Reserved</p>
                <p className="text-2xl font-bold text-lightGray">{slotsData.reserved}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-cyan/20 rounded-lg">
                <Car className="h-6 w-6 text-cyan" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-lightGray/70">Total Slots</p>
                <p className="text-2xl font-bold text-lightGray">{slotsData.total}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-lightGray/50" />
              <input
                type="text"
                placeholder="Search by slot number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-lightGray/50" />
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="input py-2"
              >
                <option value="all">All Zones</option>
                {zones.map(zone => (
                  <option key={zone} value={zone}>{zone}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-lightGray/50" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input py-2"
              >
                <option value="all">All Types</option>
                {slotTypes.map(type => (
                  <option key={type} value={type} className="capitalize">
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="card">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-lightGray mb-2">
            Parking Slots
          </h2>
          <p className="text-lightGray/70">
            Click on an available slot to book it
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {filteredSlots.map((slot) => (
              <SlotCard
                key={slot._id}
                slot={slot}
                onClick={() => handleSlotClick(slot)}
              />
            ))}
          </div>
        )}

        {filteredSlots.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Car className="h-12 w-12 text-lightGray/30 mx-auto mb-4" />
            <p className="text-lightGray/70">No slots found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="card">
        <h3 className="text-lg font-semibold text-lightGray mb-4">Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-lightGray">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-lightGray">Occupied</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-lightGray">Reserved</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span className="text-sm text-lightGray">Reserved by Others</span>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen && selectedSlot && (
        <BookingModal
          slot={selectedSlot}
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setSelectedSlot(null);
          }}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default Dashboard;
