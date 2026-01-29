import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Users, CheckCircle, Calendar, 
  TrendingUp, Clock, PieChart, Activity, AlertCircle, RefreshCw
} from 'lucide-react';
import apiService from '../services/api';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    attendance: [],
    students: [],
    recentAttendance: [],
    stats: {
      totalStudents: 0,
      todayAttendance: 0,
      weekAttendance: 0,
      attendanceRate: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all data in parallel
      const [attendanceRes, studentsRes] = await Promise.all([
        apiService.getAttendance(),
        apiService.getStudents()
      ]);

      // Handle paginated response for attendance
      const attendanceData = attendanceRes.data?.data || attendanceRes.data || [];
      
      // Handle paginated response for students
      const studentsData = studentsRes.data?.data || studentsRes.data || [];

      const today = new Date().toLocaleDateString('en-CA');
console.log("Today's Date:", today);

      
      // Filter today's records - safely handle missing data
      const todayRecords = Array.isArray(attendanceData) 
        ? attendanceData.filter(record => record && record.Date === today)
        : [];

      // Calculate week attendance (last 7 days)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekRecords = Array.isArray(attendanceData)
        ? attendanceData.filter(record => {
            if (!record || !record.Date) return false;
            try {
              const recordDate = new Date(record.Date);
              return recordDate >= weekAgo;
            } catch {
              return false;
            }
          })
        : [];

      // Calculate attendance rate safely
      const totalStudents = Array.isArray(studentsData) ? studentsData.length : 0;
      const attendanceRate = totalStudents > 0 
        ? ((todayRecords.length / totalStudents) * 100).toFixed(1)
        : 0;

      // Get recent attendance (last 10 records)
      const recentAttendance = Array.isArray(attendanceData)
        ? [...attendanceData].reverse().slice(0, 10)
        : [];

      setDashboardData({
        attendance: attendanceData,
        students: studentsData,
        recentAttendance,
        stats: {
          totalStudents,
          todayAttendance: todayRecords.length,
          weekAttendance: weekRecords.length,
          attendanceRate: parseFloat(attendanceRate) || 0
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceByHour = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const today = new Date().toLocaleDateString('en-CA');
    
    if (!Array.isArray(dashboardData.attendance)) {
      return hours.map(hour => ({
        hour: `${hour.toString().padStart(2, '0')}:00`,
        count: 0
      }));
    }

    const todayRecords = dashboardData.attendance.filter(record => 
      record && record.Date === today
    );
    
    return hours.map(hour => {
      const hourStr = hour.toString().padStart(2, '0');
      const count = todayRecords.filter(record => {
        if (!record || !record.Time) return 0;
        const recordHour = record.Time.split(':')[0];
        return recordHour === hourStr;
      }).length;
      
      return {
        hour: `${hourStr}:00`,
        count
      };
    });
  };

  const getDepartmentStats = () => {
    if (!Array.isArray(dashboardData.students) || dashboardData.stats.totalStudents === 0) {
      return [];
    }

    const deptMap = {};
    dashboardData.students.forEach(student => {
      if (student && student.dept) {
        deptMap[student.dept] = (deptMap[student.dept] || 0) + 1;
      }
    });
    
    return Object.entries(deptMap).map(([dept, count]) => ({
      dept,
      count,
      percentage: ((count / dashboardData.stats.totalStudents) * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count); // Sort by count descending
  };

  const getActiveNowCount = () => {
    if (!Array.isArray(dashboardData.recentAttendance)) {
      return 0;
    }

    const now = new Date();
    return dashboardData.recentAttendance.filter(record => {
      if (!record || !record.Date || !record.Time) return false;
      
      try {
        const recordTime = new Date(`${record.Date}T${record.Time}`);
        const diffHours = (now - recordTime) / (1000 * 60 * 60);
        return diffHours < 1; // Last hour
      } catch {
        return false;
      }
    }).length;
  };

  const departmentStats = getDepartmentStats();
  const hourlyAttendance = getAttendanceByHour();
  console.log("Hourly Attendance:", hourlyAttendance);
  
  const activeNow = getActiveNowCount();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const maxAttendance = Math.max(...hourlyAttendance.map(h => h.count), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your attendance system</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6">
        <div className="inline-flex rounded-lg border border-gray-200 p-1 bg-gray-50">
          {['today', 'week', 'month'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm font-medium rounded-md capitalize transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Showing data for {timeRange === 'today' ? 'today' : timeRange === 'week' ? 'the past 7 days' : 'the past 30 days'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.stats.totalStudents}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className={`flex items-center text-sm ${
              dashboardData.stats.totalStudents > 0 ? 'text-green-600' : 'text-gray-500'
            }`}>
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>
                {dashboardData.stats.totalStudents > 0 
                  ? 'All registered students' 
                  : 'No students registered'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Today's Attendance</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.stats.todayAttendance}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className={`flex items-center text-sm ${
              dashboardData.stats.attendanceRate > 0 ? 'text-green-600' : 'text-gray-500'
            }`}>
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>
                {dashboardData.stats.attendanceRate > 0 
                  ? `${dashboardData.stats.attendanceRate}% attendance rate` 
                  : 'No attendance today'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Weekly Attendance</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.stats.weekAttendance}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-green-600 text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>Last 7 days</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Now</p>
              <p className="text-3xl font-bold text-gray-900">{activeNow}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-green-600 text-sm">
              <Clock className="w-4 h-4 mr-1" />
              <span>Last hour</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Attendance by Hour */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Today's Attendance by Hour</span>
            </h3>
            <span className="text-sm text-gray-500">
              Total: {dashboardData.stats.todayAttendance}
            </span>
          </div>
          <div className="space-y-4">
            {hourlyAttendance.map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-16 text-sm text-gray-500">{item.hour}</div>
                <div className="flex-1">
                  <div className="flex items-center">
                    <div 
                      className="bg-blue-500 h-6 rounded transition-all duration-300"
                      style={{ 
                        width: `${(item.count / maxAttendance) * 100}%`,
                        minWidth: item.count > 0 ? '20px' : '0px'
                      }}
                    ></div>
                    <span className="ml-3 text-sm font-medium min-w-[20px]">
                      {item.count}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {dashboardData.stats.todayAttendance === 0 && (
            <div className="text-center py-8 text-gray-500">
              No attendance recorded today
            </div>
          )}
        </div>

        {/* Department Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
              <PieChart className="w-5 h-5" />
              <span>Students by Department</span>
            </h3>
            <span className="text-sm text-gray-500">
              Total: {dashboardData.stats.totalStudents}
            </span>
          </div>
          {departmentStats.length > 0 ? (
            <div className="space-y-4">
              {departmentStats.map((stat, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ 
                        backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                      }}
                    ></div>
                    <span className="text-sm font-medium">{stat.dept}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">{stat.count} students</span>
                    <span className="text-sm font-medium">{stat.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No department data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-gray-900">Recent Attendance Activity</h3>
          <span className="text-sm text-gray-500">
            Last 10 records
          </span>
        </div>
        
        {dashboardData.recentAttendance.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No.</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dashboardData.recentAttendance.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{record.Time || '--:--'}</div>
                      <div className="text-xs text-gray-500">{record.Date || '--'}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.Name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{record.Roll || 'N/A'}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{record.Dept || 'N/A'}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Present
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No recent attendance activity
          </div>
        )}
      </div>

      {/* System Status */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4">System Status</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Backend Connection</span>
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                Online
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Face Recognition Model</span>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                dashboardData.stats.totalStudents > 0 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {dashboardData.stats.totalStudents > 0 ? 'Ready' : 'No Data'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Database Records</span>
              <span className="text-sm font-medium">
                {dashboardData.attendance.length} attendance entries
              </span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h4 className="font-semibold text-blue-900 mb-4">Quick Actions</h4>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.href = '/mark-attendance'}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Mark Attendance Now
            </button>
            <button 
              onClick={() => window.location.href = '/student-registration'}
              className="w-full px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
            >
              Register New Student
            </button>
            <button 
              onClick={() => window.location.href = '/train-model'}
              className="w-full px-4 py-2 border border-gray-600 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Train AI Model
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;