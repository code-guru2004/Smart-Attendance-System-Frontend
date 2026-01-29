import React, { useState, useEffect } from 'react';
import { 
  FileText, Calendar, Filter, Download, 
  Search, Users, BarChart3, Clock, ChevronLeft, ChevronRight
} from 'lucide-react';
import apiService from '../services/api';
import { toast } from 'react-hot-toast';

const AttendanceRecords = () => {
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: '',
    roll: '',
    dept: '',
    batch: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 1
  });

  useEffect(() => {
    fetchAttendance();
  }, [pagination.page]);

  useEffect(() => {
    filterAttendance();
  }, [attendance, filters, searchTerm]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      // Get attendance with pagination parameters
      const response = await apiService.getAttendance({
        params: {
          page: pagination.page,
          limit: pagination.limit
        }
      });
      
      // Check if response is paginated or just an array
      if (response.data && response.data.data) {
        // Paginated response structure
        setAttendance(response.data.data);
        console.log("Attendance:",response.data.data);
        
        setFilteredAttendance(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.total || 0,
          pages: response.data.pages || 1
        }));
      } else {
        // Plain array response (for backward compatibility)
        setAttendance(response.data || []);
        setFilteredAttendance(response.data || []);
        setPagination(prev => ({
          ...prev,
          total: response.data?.length || 0,
          pages: 1
        }));
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
      toast.error('Failed to fetch attendance records');
      setAttendance([]);
      setFilteredAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAttendance = () => {
    // Ensure attendance is an array before filtering
    if (!Array.isArray(attendance)) {
      console.error('Attendance is not an array:', attendance);
      setFilteredAttendance([]);
      return;
    }

    let filtered = [...attendance];

    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(record => {
        if (!record) return false;
        const name = record.Name || '';
        const roll = record.Roll || '';
        const dept = record.Dept || '';
        
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               roll.toLowerCase().includes(searchTerm.toLowerCase()) ||
               dept.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    // Apply filters
    if (filters.date) {
      filtered = filtered.filter(record => record && record.Date === filters.date);
    }
    if (filters.roll) {
      filtered = filtered.filter(record => record && record.Roll === filters.roll);
    }
    if (filters.dept) {
      filtered = filtered.filter(record => record && record.Dept === filters.dept);
    }
    if (filters.batch) {
      filtered = filtered.filter(record => record && record.Batch === filters.batch);
    }

    setFilteredAttendance(filtered);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleExportCSV = () => {
    if (!Array.isArray(filteredAttendance) || filteredAttendance.length === 0) {
      toast.error('No data to export');
      return;
    }

    try {
      const headers = ['Roll', 'Name', 'Dept', 'Batch', 'Date', 'Time'];
      const csvContent = [
        headers.join(','),
        ...filteredAttendance.map(record => 
          headers.map(header => record[header] || '').join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('CSV exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export CSV');
    }
  };

  const getStats = () => {
    // Ensure attendance is an array
    if (!Array.isArray(attendance) || attendance.length === 0) {
      return {
        totalRecords: 0,
        todayRecords: 0,
        uniqueStudents: 0,
        departments: 0
      };
    }

    const today = new Date().toLocaleDateString('en-CA');
console.log("Today's Date:", today);

    
    const todayRecords = attendance.filter(record => record && record.Date === today);
    
    const uniqueStudents = [...new Set(
      attendance
        .filter(record => record && record.Roll)
        .map(record => record.Roll)
    )];
    
    const departments = [...new Set(
      attendance
        .filter(record => record && record.Dept)
        .map(record => record.Dept)
    )];

    return {
      totalRecords: attendance.length,
      todayRecords: todayRecords.length,
      uniqueStudents: uniqueStudents.length,
      departments: departments.length
    };
  };

  const stats = getStats();

  // Extract departments and batches for filter dropdowns
  const getUniqueValues = (field) => {
    if (!Array.isArray(attendance)) return [];
    
    return [...new Set(
      attendance
        .filter(record => record && record[field])
        .map(record => record[field])
    )].sort();
  };

  const departments = getUniqueValues('Dept');
  const batches = getUniqueValues('Batch');

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Records</h1>
        <p className="text-gray-600">View and manage all attendance data</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Records</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalRecords}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Today's Records</p>
              <p className="text-3xl font-bold text-gray-900">{stats.todayRecords}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Unique Students</p>
              <p className="text-3xl font-bold text-gray-900">{stats.uniqueStudents}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Departments</p>
              <p className="text-3xl font-bold text-gray-900">{stats.departments}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name, roll, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <select
              name="dept"
              value={filters.dept}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              name="batch"
              value={filters.batch}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              <option value="">All Batches</option>
              {batches.map(batch => (
                <option key={batch} value={batch}>{batch}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2 text-gray-600">
            <Filter className="w-4 h-4" />
            <span className="text-sm">
              Showing {filteredAttendance.length} of {pagination.total} records
            </span>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => fetchAttendance()}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
            >
              <span>Refresh</span>
            </button>
            <button
              onClick={handleExportCSV}
              disabled={filteredAttendance.length === 0}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                filteredAttendance.length === 0
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Roll No.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Batch
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-gray-600">Loading attendance records...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredAttendance.length > 0 ? (
                filteredAttendance.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.Roll || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.Name || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {record.Dept || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {record.Batch || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {record.Date || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {record.Time || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Present
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <FileText className="w-12 h-12 text-gray-400 mb-4" />
                      <p className="text-gray-600 text-lg mb-2">No attendance records found</p>
                      <p className="text-gray-500 text-sm">
                        {attendance.length === 0 
                          ? 'No attendance data available' 
                          : 'No records match your search criteria'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Page {pagination.page} of {pagination.pages}
                {' • '}
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} records
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className={`p-2 rounded-lg ${
                    pagination.page <= 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  let pageNum;
                  if (pagination.pages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.pages - 2) {
                    pageNum = pagination.pages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded-lg text-sm ${
                        pagination.page === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className={`p-2 rounded-lg ${
                    pagination.page >= pagination.pages
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Use the filters to narrow down attendance records. 
          You can export filtered results to CSV by clicking the "Export CSV" button.
        </p>
      </div>
    </div>
  );
};

export default AttendanceRecords;