import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import NotificationBell from './NotificationBell';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-custom-darkGray border-b border-custom-darkGray/50 sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Mobile menu button */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-md text-lightGray hover:text-cyan hover:bg-custom-darkGray/50 transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo */}
            <Link to="/dashboard" className="flex items-center space-x-2 ml-2 lg:ml-0">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan to-teal rounded-lg flex items-center justify-center">
                <span className="text-custom-dark font-bold text-sm">SP</span>
              </div>
              <span className="text-xl font-bold gradient-text hidden sm:block">
                Smart Parking
              </span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {/* Connection status */}
            <div className="hidden sm:flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-sm text-lightGray/70">
                {connected ? 'Connected' : 'Disconnected'}
              </span>
              {!connected && (
                <button
                  onClick={() => window.location.reload()}
                  className="text-xs text-cyan hover:text-cyan/80 underline"
                  title="Retry connection"
                >
                  Retry
                </button>
              )}
            </div>

            {/* Notifications */}
            <NotificationBell />

            {/* User menu */}
            <div className="relative group">
              <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors">
                <div className="w-8 h-8 bg-cyan/20 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-cyan" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-lightGray">{user?.fullName}</p>
                  <p className="text-xs text-lightGray/70 capitalize">{user?.role}</p>
                </div>
              </button>

              {/* Dropdown menu */}
              <div className="absolute right-0 mt-2 w-48 bg-custom-darkGray border border-custom-darkGray/50 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-1">
                  <Link
                    to="/profile"
                    className="flex items-center px-4 py-2 text-sm text-lightGray hover:bg-custom-darkGray/50 transition-colors"
                  >
                    <Settings className="h-4 w-4 mr-3" />
                    Profile Settings
                  </Link>
                  
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex items-center px-4 py-2 text-sm text-lightGray hover:bg-custom-darkGray/50 transition-colors"
                    >
                      <Settings className="h-4 w-4 mr-3" />
                      Admin Panel
                    </Link>
                  )}
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-lightGray hover:bg-custom-darkGray/50 transition-colors"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
