import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, UserPlus, Camera, Users, FileText, Cpu, BarChart3, Settings2 } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { path: '/dashboard', label: 'Dashboard', icon: <BarChart3 className="w-5 h-5" /> },
    { path: '/mark-attendance', label: 'Mark Attendance', icon: <Camera className="w-5 h-5" /> },
    { path: '/attendance-records', label: 'Records', icon: <FileText className="w-5 h-5" /> },
    { path: '/student-registration', label: 'Register Student', icon: <UserPlus className="w-5 h-5" /> },
    { path: '/student-list', label: 'Students', icon: <Users className="w-5 h-5" /> },
    { path: '/train-model', label: 'Train Model', icon: <Cpu className="w-5 h-5" /> },
    { path: '/developer-tool', label: 'Developer', icon: <Settings2  className="w-5 h-5" /> },
  ];

  return (
    <nav className="bg-white shadow-lg border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
         

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  location.pathname === item.path
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;