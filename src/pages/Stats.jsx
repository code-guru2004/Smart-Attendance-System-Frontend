import React, { useState, useEffect } from 'react';
import {
  Database, Cpu, Users, FileCheck,
  Clock, HardDrive, Activity, Zap,
  BarChart3, TrendingUp, Shield, Layers,
  RefreshCw, AlertCircle, CheckCircle, XCircle,
  Download, Calendar, Hash, Percent,
  Server, MemoryStick, Network, CpuIcon
} from 'lucide-react';
import apiService from '../services/api';

const Stats = () => {
  const [stats, setStats] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchAllData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [statsRes, attendanceRes, trainingRes, healthRes] = await Promise.all([
        apiService.getStats(),
        apiService.getAttendance({ limit: 1000 }),
        apiService.getTrainingStatus(),
        apiService.checkHealth()
      ]);

     // console.log('Fetched stats:', statsRes.data);
      

      // CORRECTED: Access data properly based on response structure
      setStats(statsRes.data); // /stats returns direct object
      setAttendanceData(attendanceRes.data.data || []); // /attendance returns {data: [...]}
      setTrainingStatus(trainingRes.data); // /training_status returns direct object
      setHealthStatus(healthRes.data); // /health returns direct object
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  const getLocalDate = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const getAttendanceByDate = () => {
    if (!attendanceData || attendanceData.length === 0) return [];
  
    const today = getLocalDate();
  
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = `${yesterdayDate.getFullYear()}-${String(
      yesterdayDate.getMonth() + 1
    ).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  
    switch (timeRange) {
      case 'today':
        return attendanceData.filter(r => r.Date === today);
  
      case 'yesterday':
        return attendanceData.filter(r => r.Date === yesterday);
  
      case 'week': {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekAgoStr = `${weekAgo.getFullYear()}-${String(
          weekAgo.getMonth() + 1
        ).padStart(2, '0')}-${String(weekAgo.getDate()).padStart(2, '0')}`;
  
        return attendanceData.filter(r => r.Date >= weekAgoStr);
      }
  
      case 'month': {
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        const monthAgoStr = `${monthAgo.getFullYear()}-${String(
          monthAgo.getMonth() + 1
        ).padStart(2, '0')}-${String(monthAgo.getDate()).padStart(2, '0')}`;
  
        return attendanceData.filter(r => r.Date >= monthAgoStr);
      }
  
      default:
        return attendanceData;
    }
  };
  

  const getAttendanceTrend = () => {
    const filteredAttendance = getAttendanceByDate();
    //console.log('Filtered attendance for trend:', filteredAttendance);
    
    const todayCount = filteredAttendance.length;
    
    if (timeRange === 'today' && attendanceData.length > 0) {
      const yesterday = attendanceData.filter(record => 
        record.Date === new Date(Date.now() - 86400000).toISOString().split('T')[0]
      );
      const yesterdayCount = yesterday.length;
      
      if (yesterdayCount === 0) return { trend: 'new', percent: 100 };
      const percentChange = ((todayCount - yesterdayCount) / yesterdayCount) * 100;
      return {
        trend: percentChange >= 0 ? 'up' : 'down',
        percent: Math.abs(percentChange).toFixed(1)
      };
    }
    
    return { trend: 'neutral', percent: 0 };
  };

  const getDeptDistribution = () => {
    if (!attendanceData || attendanceData.length === 0) return [];
    
    const deptMap = {};
    attendanceData.forEach(record => {
      if (record.Dept) {
        deptMap[record.Dept] = (deptMap[record.Dept] || 0) + 1;
      }
    });
    return Object.entries(deptMap).map(([dept, count]) => ({ dept, count }));
  };

  const getPeakHours = () => {
    if (!attendanceData || attendanceData.length === 0) return [];
    
    const hourMap = {};
    attendanceData.forEach(record => {
      if (record.Time) {
        const hour = record.Time.split(':')[0];
        hourMap[hour] = (hourMap[hour] || 0) + 1;
      }
    });
    
    return Object.entries(hourMap)
      .map(([hour, count]) => ({ hour: `${hour}:00`, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const exportToCSV = () => {
    setExporting(true);
    try {
      const csvContent = [
        ['Metric', 'Value', 'Timestamp'],
        ['Total Students', stats?.students || 0, new Date().toISOString()],
        ['Total Images', stats?.images || 0, new Date().toISOString()],
        ['Face Embeddings', stats?.embeddings || 0, new Date().toISOString()],
        ['Total Attendance', stats?.attendance_total || 0, new Date().toISOString()],
        ['Attendance Today', stats?.attendance_today || 0, new Date().toISOString()],
        ['Model Trained', (stats?.embeddings || 0) > 0 ? 'Yes' : 'No', new Date().toISOString()],
        ['Training Status', trainingStatus?.is_training ? 'Training' : 'Idle', new Date().toISOString()],
        ['Server Status', healthStatus?.status || 'unknown', new Date().toISOString()]
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance_stats_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
          <p className="text-gray-600">Loading system statistics...</p>
        </div>
      </div>
    );
  }

  const attendanceTrend = getAttendanceTrend();
  const deptDistribution = getDeptDistribution();
  const peakHours = getPeakHours();
  const filteredAttendance = getAttendanceByDate();

  // Debug logs to see what data you're getting
  // console.log('Stats data:', stats);
     console.log('Attendance data:', attendanceData);
  // console.log('Filtered attendance:', filteredAttendance);
  // console.log('Training status:', trainingStatus);
  // console.log('Health status:', healthStatus);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">System Statistics</h1>
          <p className="text-gray-600">Comprehensive system metrics and performance analytics</p>
        </div>
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          <button
            onClick={fetchAllData}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportToCSV}
            disabled={exporting}
            className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Attendance Analytics</h2>
          <div className="flex space-x-2">
            {['today', 'yesterday', 'week', 'month'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg text-sm font-medium capitalize ${
                  timeRange === range
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-700">Attendance</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{filteredAttendance.length}</p>
            <p className="text-sm text-gray-600 capitalize">{timeRange}</p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-700">Unique Students</span>
              <Users className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {[...new Set(filteredAttendance.map(r => r.Roll))].length}
            </p>
            <p className="text-sm text-gray-600">Distinct students</p>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-700">Trend</span>
              {attendanceTrend.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : attendanceTrend.trend === 'down' ? (
                <TrendingUp className="w-4 h-4 text-red-600 transform rotate-180" />
              ) : (
                <Activity className="w-4 h-4 text-gray-600" />
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {attendanceTrend.trend === 'new' ? 'New' : `${attendanceTrend.percent}%`}
            </p>
            <p className="text-sm text-gray-600">
              {attendanceTrend.trend === 'up' ? 'Increase' : 
               attendanceTrend.trend === 'down' ? 'Decrease' : 
               attendanceTrend.trend === 'new' ? 'First day' : 'Neutral'}
            </p>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-orange-700">Avg/Hour</span>
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {filteredAttendance.length > 0 ? 
                Math.round(filteredAttendance.length / (timeRange === 'today' ? 24 : 
                timeRange === 'week' ? 168 : timeRange === 'month' ? 720 : 24)) : 0}
            </p>
            <p className="text-sm text-gray-600">Average count</p>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* System Overview */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <Server className="w-5 h-5 mr-2 text-blue-600" />
              System Overview
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                {/* Database Stats */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-white rounded-lg">
                      <Database className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Database</p>
                      <p className="text-sm text-gray-600">Storage and data metrics</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Students</span>
                      <span className="font-semibold text-gray-900">{stats?.students || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Face Images</span>
                      <span className="font-semibold text-gray-900">{stats?.images || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Embeddings</span>
                      <span className="font-semibold text-gray-900">{stats?.embeddings || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Images/Student</span>
                      <span className="font-semibold text-gray-900">
                        {stats?.students > 0 ? (stats.images / stats.students).toFixed(1) : 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Attendance Stats */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-white rounded-lg">
                      <FileCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Attendance</p>
                      <p className="text-sm text-gray-600">Marking and records</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Records</span>
                      <span className="font-semibold text-gray-900">{stats?.attendance_total || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Today's Count</span>
                      <span className="font-semibold text-gray-900">{stats?.attendance_today || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Attendance Rate</span>
                      <span className="font-semibold text-gray-900">
                        {stats?.students > 0 ? ((stats.attendance_today / stats.students) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* AI Model Stats */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-white rounded-lg">
                      <Cpu className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">AI Model</p>
                      <p className="text-sm text-gray-600">Training and status</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status</span>
                      <span className={`font-semibold ${trainingStatus?.is_training ? 'text-yellow-600' : 'text-green-600'}`}>
                        {trainingStatus?.is_training ? 'Training' : 'Ready'}
                      </span>
                    </div>
                    {trainingStatus?.is_training && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Progress</span>
                          <span className="font-semibold text-gray-900">{trainingStatus.progress || 0}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Processed</span>
                          <span className="font-semibold text-gray-900">
                            {trainingStatus.processed_students || 0}/{trainingStatus.total_students || 0}
                          </span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Cache Status</span>
                      <span className={`font-semibold ${(stats?.embeddings || 0) > 0 ? 'text-green-600' : 'text-gray-600'}`}>
                        {(stats?.embeddings || 0) > 0 ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {trainingStatus?.message && (
                      <div className="pt-3 border-t">
                        <p className="text-xs text-gray-600 truncate" title={trainingStatus.message}>
                          {trainingStatus.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Server Health */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-white rounded-lg">
                      <Activity className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Server Health</p>
                      <p className="text-sm text-gray-600">System status</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status</span>
                      <span className={`font-semibold ${healthStatus?.status === 'ok' ? 'text-green-600' : 'text-red-600'}`}>
                        {healthStatus?.status === 'ok' ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Dataset</span>
                      <span className={`font-semibold ${healthStatus?.dataset_exists ? 'text-green-600' : 'text-red-600'}`}>
                        {healthStatus?.dataset_exists ? 'Exists' : 'Missing'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Embeddings</span>
                      <span className={`font-semibold ${healthStatus?.embeddings_loaded ? 'text-green-600' : 'text-yellow-600'}`}>
                        {healthStatus?.embeddings_loaded ? 'Loaded' : 'Not Loaded'}
                      </span>
                    </div>
                    {healthStatus?.timestamp && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Last Check</span>
                        <span className="font-semibold text-gray-900">
                          {new Date(healthStatus.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-600" />
            Performance Metrics
          </h2>
          
          <div className="space-y-6">
            {/* Optimization Features */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Optimization Features</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <Layers className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm text-gray-900">Multi-layer Prevention</p>
                    <p className="text-xs text-gray-600">Duplicate detection system</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <CpuIcon className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm text-gray-900">Parallel Processing</p>
                    <p className="text-xs text-gray-600">Fast model training</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <MemoryStick className="w-4 h-4 text-purple-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm text-gray-900">Intelligent Caching</p>
                    <p className="text-xs text-gray-600">5-minute cache timeout</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                  <Network className="w-4 h-4 text-orange-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm text-gray-900">Optimized Detection</p>
                    <p className="text-xs text-gray-600">OpenCV backend</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Peak Hours */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Peak Attendance Hours</h3>
              <div className="space-y-2">
                {peakHours.length > 0 ? (
                  peakHours.map((hour, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex items-center space-x-3">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{hour.hour}</span>
                      </div>
                      <span className="font-semibold text-gray-900">{hour.count}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No attendance data</p>
                )}
              </div>
            </div>

            {/* Department Distribution */}
            {deptDistribution.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Department Distribution</h3>
                <div className="space-y-2">
                  {deptDistribution.slice(0, 5).map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <span className="text-sm text-gray-700 truncate">{dept.dept}</span>
                      <span className="font-semibold text-gray-900">{dept.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Attendance</h2>
        {filteredAttendance.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Roll</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Department</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Batch</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.slice(0, 10).map((record, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-900">{record.Roll}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{record.Name}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{record.Dept}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{record.Batch}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{record.Date}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{record.Time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <FileCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No attendance records found for {timeRange}</p>
          </div>
        )}
        {filteredAttendance.length > 10 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Showing 10 of {filteredAttendance.length} records
            </p>
          </div>
        )}
      </div>

      {/* System Health */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">System Health Check</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`p-4 rounded-lg ${(stats?.students || 0) > 0 ? 'bg-green-50' : 'bg-yellow-50'}`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${(stats?.students || 0) > 0 ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <Users className={`w-5 h-5 ${(stats?.students || 0) > 0 ? 'text-green-600' : 'text-yellow-600'}`} />
              </div>
              <div>
                <p className="font-medium text-gray-900">Students</p>
                <p className={`text-sm ${(stats?.students || 0) > 0 ? 'text-green-700' : 'text-yellow-700'}`}>
                  {(stats?.students || 0) > 0 ? 'Registered' : 'No students'}
                </p>
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg ${(stats?.embeddings || 0) > 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${(stats?.embeddings || 0) > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                <Cpu className={`w-5 h-5 ${(stats?.embeddings || 0) > 0 ? 'text-green-600' : 'text-red-600'}`} />
              </div>
              <div>
                <p className="font-medium text-gray-900">Model</p>
                <p className={`text-sm ${(stats?.embeddings || 0) > 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {(stats?.embeddings || 0) > 0 ? 'Trained' : 'Not Trained'}
                </p>
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg ${(stats?.images || 0) >= (stats?.students || 0) * 3 ? 'bg-green-50' : 'bg-yellow-50'}`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${(stats?.images || 0) >= (stats?.students || 0) * 3 ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <Database className={`w-5 h-5 ${(stats?.images || 0) >= (stats?.students || 0) * 3 ? 'text-green-600' : 'text-yellow-600'}`} />
              </div>
              <div>
                <p className="font-medium text-gray-900">Images</p>
                <p className={`text-sm ${(stats?.images || 0) >= (stats?.students || 0) * 3 ? 'text-green-700' : 'text-yellow-700'}`}>
                  {(stats?.images || 0) >= (stats?.students || 0) * 3 ? 'Sufficient' : 'More needed'}
                </p>
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg ${healthStatus?.status === 'ok' ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${healthStatus?.status === 'ok' ? 'bg-green-100' : 'bg-red-100'}`}>
                <Server className={`w-5 h-5 ${healthStatus?.status === 'ok' ? 'text-green-600' : 'text-red-600'}`} />
              </div>
              <div>
                <p className="font-medium text-gray-900">Server</p>
                <p className={`text-sm ${healthStatus?.status === 'ok' ? 'text-green-700' : 'text-red-700'}`}>
                  {healthStatus?.status === 'ok' ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;