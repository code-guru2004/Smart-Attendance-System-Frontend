import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Camera, Users, FileCheck, Cpu, 
  BarChart3, Clock, CheckCircle, AlertCircle,
  Database, Shield, Zap, Server,
  RefreshCw, Activity, Layers, CpuIcon
} from 'lucide-react';
import apiService from '../services/api';

const Home = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    images: 0,
    embeddings: 0,
    attendanceToday: 0,
    attendanceTotal: 0,
    modelTrained: false,
    serverStatus: false,
    trainingStatus: null
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchAllStats();
    // Set up interval for real-time updates
    const interval = setInterval(fetchAllStats, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      
      // Check server health first
      const health = await apiService.checkHealth();
      console.log('Health check:', health);
      
      // Get comprehensive stats from /stats endpoint
      const statsRes = await apiService.getStats();
      console.log('Stats response:', statsRes);
      
      // Get training status
      const trainingStatusRes = await apiService.getTrainingStatus();
      console.log('Training status response:', trainingStatusRes);
      // Get today's attendance
      const today = new Date().toISOString().split('T')[0];
      console.log('Todays date:', today);
      
      const attendanceRes = await apiService.getAttendance({ limit: 1000 });
      console.log('Attendance response:', attendanceRes);
      const todayRecords = attendanceRes.data.data.filter(record => record.Date === today);
      console.log("Today's attendance records:", todayRecords);
      
      setStats({
        serverStatus: health.data.status === 'ok',
        totalStudents: statsRes.data.students || 0,
        images: statsRes.data.images || 0,
        embeddings: statsRes.data.embeddings || 0,
        attendanceToday: statsRes.data.attendance_today || todayRecords.length,
        attendanceTotal: statsRes.data.attendance_total || 0,
        modelTrained: (statsRes.data.embeddings || 0) > 0,
        trainingStatus: trainingStatusRes
      });
      
      setLastUpdated(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats(prev => ({
        ...prev,
        serverStatus: false
      }));
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <Camera className="w-8 h-8 text-blue-600" />,
      title: 'Face Recognition',
      description: 'AI-powered attendance with enhanced prevention system',
      path: '/mark-attendance',
      color: 'bg-blue-50 hover:bg-blue-100',
      badge: 'Enhanced'
    },
    {
      icon: <Users className="w-8 h-8 text-green-600" />,
      title: 'Student Management',
      description: 'Register students with 3-5 images each',
      path: '/student-registration',
      color: 'bg-green-50 hover:bg-green-100'
    },
    {
      icon: <Cpu className="w-8 h-8 text-purple-600" />,
      title: 'Fast AI Training',
      description: 'Parallel processing for quick model training',
      path: '/train-model',
      color: 'bg-purple-50 hover:bg-purple-100',
      badge: 'Fast'
    },
    {
      icon: <FileCheck className="w-8 h-8 text-orange-600" />,
      title: 'Attendance Reports',
      description: 'View, filter, and export attendance records',
      path: '/attendance-records',
      color: 'bg-orange-50 hover:bg-orange-100'
    },
    {
      icon: <Database className="w-8 h-8 text-indigo-600" />,
      title: 'System Stats',
      description: 'Detailed system metrics and performance',
      path: '/stats',
      color: 'bg-indigo-50 hover:bg-indigo-100'
    },
    {
      icon: <Shield className="w-8 h-8 text-red-600" />,
      title: 'Anti-Duplication',
      description: 'Multi-layer duplicate prevention system',
      color: 'bg-red-50 hover:bg-red-100',
      badge: 'New'
    }
  ];

  const quickActions = [
    { 
      label: 'Mark Attendance', 
      path: '/mark-attendance', 
      variant: 'primary',
      icon: <Camera className="w-4 h-4" />
    },
    { 
      label: 'Register Student', 
      path: '/student-registration', 
      variant: 'secondary',
      icon: <Users className="w-4 h-4" />
    },
    { 
      label: 'Train Model', 
      path: '/train-model', 
      variant: stats.trainingStatus?.is_training ? 'warning' : 'outline',
      icon: <Cpu className="w-4 h-4" />
    },
    { 
      label: 'View Reports', 
      path: '/attendance-records', 
      variant: 'outline',
      icon: <FileCheck className="w-4 h-4" />
    }
  ];

  const systemInfo = [
    { label: 'Images Processed', value: stats.images, icon: <Database className="w-4 h-4" /> },
    { label: 'Face Embeddings', value: stats.embeddings, icon: <CpuIcon className="w-4 h-4" /> },
    { label: 'Total Attendance', value: stats.attendanceTotal, icon: <FileCheck className="w-4 h-4" /> },
    { label: 'Cache Status', value: stats.modelTrained ? 'Active' : 'Inactive', icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header with refresh */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Smart Attendance System
          </h1>
          <p className="text-lg text-gray-600">
            Optimized facial recognition with parallel processing
          </p>
        </div>
        <button
          onClick={fetchAllStats}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Updating...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Stats Cards - Enhanced */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-blue-600">Students</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalStudents}</p>
          <p className="text-sm text-gray-500">Registered in system</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-sm font-medium text-green-600">Today</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.attendanceToday}</p>
          <p className="text-sm text-gray-500">Attendance marked today</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-lg ${stats.trainingStatus?.is_training ? 'bg-yellow-50' : stats.modelTrained ? 'bg-purple-50' : 'bg-gray-100'}`}>
              <Cpu className={`w-6 h-6 ${stats.trainingStatus?.is_training ? 'text-yellow-600' : stats.modelTrained ? 'text-purple-600' : 'text-gray-400'}`} />
            </div>
            <span className={`text-sm font-medium ${stats.trainingStatus?.is_training ? 'text-yellow-600' : stats.modelTrained ? 'text-purple-600' : 'text-gray-500'}`}>
              Model
            </span>
          </div>
          {stats.trainingStatus?.is_training ? (
            <>
              <p className="text-xl font-bold text-yellow-600 mb-1">Training {stats.trainingStatus.progress}%</p>
              <p className="text-sm text-gray-500 truncate" title={stats.trainingStatus.message}>
                {stats.trainingStatus.message}
              </p>
            </>
          ) : (
            <>
              <p className="text-3xl font-bold text-gray-900 mb-2">
                {stats.modelTrained ? 'Ready' : 'Not Trained'}
              </p>
              <p className="text-sm text-gray-500">
                {stats.modelTrained ? `${stats.embeddings} embeddings` : 'Train required'}
              </p>
            </>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-lg ${stats.serverStatus ? 'bg-green-50' : 'bg-red-50'}`}>
              {stats.serverStatus ? (
                <Server className="w-6 h-6 text-green-600" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-600" />
              )}
            </div>
            <span className={`text-sm font-medium ${stats.serverStatus ? 'text-green-600' : 'text-red-600'}`}>
              Server
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">
            {stats.serverStatus ? 'Online' : 'Offline'}
          </p>
          {lastUpdated && (
            <p className="text-sm text-gray-500">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
      </div>

      {/* System Info Bar */}
      <div className="bg-gray-50 rounded-xl p-4 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {systemInfo.map((info, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                {info.icon}
              </div>
              <div>
                <p className="text-sm text-gray-500">{info.label}</p>
                <p className="font-semibold text-gray-900">{info.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Features</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Zap className="w-4 h-4" />
            <span>Optimized for speed</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            feature.path ? (
              <Link
                key={index}
                to={feature.path}
                className={`${feature.color} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-lg bg-white group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  {feature.badge && (
                    <span className="px-2 py-1 text-xs font-medium bg-white rounded-full border">
                      {feature.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </Link>
            ) : (
              <div
                key={index}
                className={`${feature.color} rounded-xl p-6 border border-gray-200`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-lg bg-white">
                    {feature.icon}
                  </div>
                  {feature.badge && (
                    <span className="px-2 py-1 text-xs font-medium bg-white rounded-full border">
                      {feature.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Layers className="w-4 h-4" />
                    <span>Multi-layer prevention</span>
                  </div>
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.path}
              className={`
                px-6 py-4 rounded-lg text-center font-medium transition-all
                flex items-center justify-center space-x-2
                ${action.variant === 'primary' 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl' 
                  : action.variant === 'secondary'
                  ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
                  : action.variant === 'warning'
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600 shadow-lg hover:shadow-xl'
                  : 'border-2 border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                }
              `}
            >
              {action.icon}
              <span>{action.label}</span>
              {action.variant === 'warning' && (
                <span className="ml-2 animate-pulse">●</span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Performance Notes */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start space-x-3">
          <Zap className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-blue-900 mb-1">System Optimizations Active</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Parallel processing for fast training</li>
              <li>• Multi-layer duplicate prevention</li>
              <li>• Intelligent caching (5-minute cache timeout)</li>
              <li>• Optimized face detection (OpenCV backend)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;