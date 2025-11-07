import React from 'react';
import { Car, Crown, Accessibility } from 'lucide-react';

const SlotCard = ({ slot, onClick }) => {
  const getSlotStatus = () => {
    // Debug: Log slot info (remove in production)
    // console.log('Slot:', slot.slotNumber, 'Status:', slot.status, 'IsReserved:', slot.isReserved);
    
    if (slot.isReserved) {
      return slot.activeBooking?.userId === slot.currentBookingId ? 'reserved' : 'reserved-others';
    }
    
    // Check if slot is occupied (status 1) or available (status 0)
    if (slot.status === 1) {
      return 'occupied';
    } else if (slot.status === 0) {
      return 'available';
    }
    
    // Default to available if status is not set
    return 'available';
  };

  const getSlotIcon = () => {
    switch (slot.slotType) {
      case 'VIP':
        return <Crown className="h-4 w-4" />;
      case 'handicapped':
        return <Accessibility className="h-4 w-4" />;
      default:
        return <Car className="h-4 w-4" />;
    }
  };

  const getSlotTypeColor = () => {
    switch (slot.slotType) {
      case 'VIP':
        return 'ring-purple-500/50';
      case 'handicapped':
        return 'ring-blue-500/50';
      default:
        return '';
    }
  };

  const status = getSlotStatus();
  const isClickable = status === 'available';

  const getStatusClasses = () => {
    switch (status) {
      case 'available':
        return 'border-green-500 bg-green-500/20 text-green-400 hover:bg-green-500/30';
      case 'occupied':
        return 'border-red-500 bg-red-500/20 text-red-400';
      case 'reserved':
        return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      case 'reserved-others':
        return 'border-orange-500 bg-orange-500/10 text-orange-400';
      default:
        return 'border-custom-darkGray bg-custom-darkGray/20 text-lightGray';
    }
  };

  return (
    <div
      className={`relative flex h-20 w-20 items-center justify-center rounded-lg border-2 transition-all duration-200 cursor-pointer ${getStatusClasses()} ${getSlotTypeColor()} ${
        isClickable ? 'hover:scale-105' : 'cursor-not-allowed'
      }`}
      onClick={isClickable ? onClick : undefined}
      title={`${slot.slotNumber} - ${slot.zone} (${slot.slotType})`}
    >
      <div className="text-center">
        <div className="flex items-center justify-center mb-1">
          {getSlotIcon()}
        </div>
        <div className="text-xs font-medium">{slot.slotNumber}</div>
        <div className="text-xs opacity-70">{slot.zone}</div>
        
        {slot.activeBooking && (
          <div className="absolute -top-1 -right-1">
            <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
          </div>
        )}
        
        {slot.isSimulated && (
          <div className="absolute -bottom-1 -left-1">
            <div className="w-2 h-2 bg-cyan rounded-full animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
};

export default SlotCard;
