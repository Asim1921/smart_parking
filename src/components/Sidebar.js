import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Home, 
  Calendar, 
  User, 
  AlertTriangle, 
  DollarSign, 
  Users,
  X,
  BarChart3,
  Car
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const userNavItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
    },
    {
      name: 'My Bookings',
      href: '/bookings',
      icon: Calendar,
    },
    {
      name: 'My Reports',
      href: '/reports',
      icon: AlertTriangle,
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: User,
    },
  ];

  const adminNavItems = [
    {
      name: 'Admin Dashboard',
      href: '/admin',
      icon: BarChart3,
    },
    {
      name: 'Manage Slots',
      href: '/admin/slots',
      icon: Car,
    },
    {
      name: 'Misuse Reports',
      href: '/admin/reports',
      icon: AlertTriangle,
    },
    {
      name: 'Cancellations',
      href: '/admin/cancellations',
      icon: DollarSign,
    },
    {
      name: 'Users',
      href: '/admin/users',
      icon: Users,
    },
  ];

  const navItems = user?.role === 'admin' 
    ? [...userNavItems, ...adminNavItems]
    : userNavItems;

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.href;
    
    return (
      <NavLink
        to={item.href}
        onClick={onClose}
        className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
          isActive
            ? 'bg-cyan/20 text-cyan border-r-2 border-cyan'
            : 'text-lightGray hover:bg-custom-darkGray/50 hover:text-cyan'
        }`}
      >
        <item.icon className="h-5 w-5 mr-3" />
        {item.name}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-custom-darkGray border-r border-custom-darkGray/50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-custom-darkGray/50">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan to-teal rounded-lg flex items-center justify-center">
                <span className="text-custom-dark font-bold text-sm">SP</span>
              </div>
              <span className="text-lg font-bold gradient-text">Smart Parking</span>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 rounded-md text-lightGray hover:text-cyan hover:bg-custom-darkGray/50 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavItem key={item.name} item={item} />
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-custom-darkGray/50">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-custom-dark/50">
              <div className="w-10 h-10 bg-cyan/20 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-lightGray truncate">
                  {user?.fullName}
                </p>
                <p className="text-xs text-lightGray/70 capitalize">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
