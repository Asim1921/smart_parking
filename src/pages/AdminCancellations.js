import React from 'react';
import { DollarSign } from 'lucide-react';

const AdminCancellations = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-lightGray">Cancellation Management</h1>
        <p className="text-lightGray/70 mt-1">
          View and manage cancellation fees
        </p>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <DollarSign className="h-12 w-12 text-lightGray/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-lightGray mb-2">Cancellation Fees</h3>
          <p className="text-lightGray/70">
            This feature will be implemented in the next phase
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminCancellations;
