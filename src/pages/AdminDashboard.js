import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  BarChart3, 
  Users, 
  Car, 
  AlertTriangle, 
  DollarSign,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { adminAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  const { data: stats, isLoading, error } = useQuery(
    'admin-dashboard-stats',
    () => adminAPI.getDashboardStats().then(res => res.data),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-lightGray/70">{title}</p>
          <p className="text-2xl font-bold text-lightGray">{value}</p>
          {subtitle && (
            <p className="text-xs text-lightGray/50">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );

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
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-lightGray/70">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-lightGray">Admin Dashboard</h1>
        <p className="text-lightGray/70 mt-1">
          System overview and management
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats?.users?.total || 0}
          icon={Users}
          color="bg-blue-500"
          subtitle={`${stats?.users?.active || 0} active`}
        />
        
        <StatCard
          title="Parking Slots"
          value={stats?.slots?.total || 0}
          icon={Car}
          color="bg-green-500"
          subtitle={`${stats?.slots?.available || 0} available`}
        />
        
        <StatCard
          title="Total Bookings"
          value={stats?.bookings?.total || 0}
          icon={BarChart3}
          color="bg-purple-500"
          subtitle={`${stats?.bookings?.active || 0} active`}
        />
        
        <StatCard
          title="Misuse Reports"
          value={stats?.reports?.total || 0}
          icon={AlertTriangle}
          color="bg-red-500"
          subtitle={`${stats?.reports?.pending || 0} pending`}
        />
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Slot Status */}
        <div className="card">
          <h3 className="text-lg font-semibold text-lightGray mb-4">Slot Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-lightGray">Available</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.slots?.available || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-lightGray">Occupied</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.slots?.occupied || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                <span className="text-lightGray">Reserved</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.slots?.reserved || 0}</span>
            </div>
          </div>
        </div>

        {/* Booking Status */}
        <div className="card">
          <h3 className="text-lg font-semibold text-lightGray mb-4">Booking Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-lightGray">Active</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.bookings?.active || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-lightGray">Completed</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.bookings?.completed || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-lightGray">Cancelled</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.bookings?.cancelled || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue and Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Summary */}
        <div className="card">
          <h3 className="text-lg font-semibold text-lightGray mb-4">Revenue Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-green-400" />
                <span className="text-lightGray">Total Revenue</span>
              </div>
              <span className="font-semibold text-cyan">${stats?.bookings?.totalRevenue || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-yellow-400" />
                <span className="text-lightGray">Cancellation Fees</span>
              </div>
              <span className="font-semibold text-cyan">${stats?.revenue?.totalFees || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Activity className="h-5 w-5 text-blue-400" />
                <span className="text-lightGray">Net Revenue</span>
              </div>
              <span className="font-semibold text-cyan">${stats?.revenue?.netRevenue || 0}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold text-lightGray mb-4">Recent Activity (24h)</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-5 w-5 text-blue-400" />
                <span className="text-lightGray">New Bookings</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.recentActivity?.bookings || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                <span className="text-lightGray">New Reports</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.recentActivity?.reports || 0}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-green-400" />
                <span className="text-lightGray">New Users</span>
              </div>
              <span className="font-semibold text-lightGray">{stats?.recentActivity?.users || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-lightGray mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            className="btn-outline"
            onClick={() => navigate('/admin/slots')}
          >
            <Car className="h-4 w-4 mr-2" />
            Manage Slots
          </button>
          <button 
            className="btn-outline"
            onClick={() => navigate('/admin/reports')}
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Review Reports
          </button>
          <button 
            className="btn-outline"
            onClick={() => navigate('/admin/users')}
          >
            <Users className="h-4 w-4 mr-2" />
            Manage Users
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
