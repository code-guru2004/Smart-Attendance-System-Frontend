import React, { useState } from 'react';
import { Trash2, AlertTriangle, CheckCircle, XCircle, RefreshCw, FileCheck, Calendar } from 'lucide-react';
import apiService from '../services/api';

const DeleteAttendance = () => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(null);

  // Fetch current attendance stats
  const fetchStats = async () => {
    try {
      const response = await apiService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  React.useEffect(() => {
    fetchStats();
  }, []);

  const handleDelete = async () => {
    if (confirmText !== 'DELETE') {
      setResult({
        type: 'error',
        message: 'Please type "DELETE" in the confirmation box'
      });
      return;
    }

    setIsDeleting(true);
    setResult(null);

    try {
      const response = await apiService.deleteAllAttendance();
      
      if (response.data.success) {
        setResult({
          type: 'success',
          message: `Successfully deleted ${response.data.deleted_count} attendance records`
        });
        // Clear confirmation text
        setConfirmText('');
        // Refresh stats
        fetchStats();
      } else {
        setResult({
          type: 'error',
          message: response.data.message || 'Failed to delete attendance'
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.message || 'An error occurred while deleting attendance'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Delete Attendance Records</h1>
        <p className="text-gray-600">Permanently delete all attendance records from the system</p>
      </div>

      {/* Current Stats Card */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Attendance Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-700">Total Records</span>
              <FileCheck className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.attendance_total || 0}
            </p>
            <p className="text-sm text-gray-600">All time attendance</p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-700">Today's Attendance</span>
              <Calendar className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.attendance_today || 0}
            </p>
            <p className="text-sm text-gray-600">Marked today</p>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-red-700">Actions</span>
              <RefreshCw className="w-4 h-4 text-red-600" />
            </div>
            <button
              onClick={fetchStats}
              className="text-sm text-red-700 hover:text-red-800 font-medium"
            >
              Refresh Stats
            </button>
          </div>
        </div>
      </div>

      {/* Warning Box */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">⚠️ Warning: This action is irreversible!</h3>
            <ul className="text-red-800 space-y-2">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>All attendance records will be permanently deleted</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>This action cannot be undone</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Attendance reports and analytics will be reset</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Student information will NOT be affected</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Confirmation Box */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirmation Required</h3>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="confirmText" className="block text-sm font-medium text-gray-700 mb-2">
              Type <span className="font-bold text-red-600">DELETE</span> to confirm
            </label>
            <input
              type="text"
              id="confirmText"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Type DELETE here"
              disabled={isDeleting}
            />
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleDelete}
              disabled={isDeleting || confirmText !== 'DELETE'}
              className={`
                px-6 py-3 rounded-lg font-medium flex items-center space-x-2
                ${confirmText === 'DELETE' && !isDeleting
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {isDeleting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  <span>Delete All Attendance Records</span>
                </>
              )}
            </button>
            
            <button
              onClick={() => {
                setConfirmText('');
                setResult(null);
              }}
              disabled={isDeleting}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {/* Result Message */}
      {result && (
        <div className={`rounded-xl p-4 ${result.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <div className="flex items-center space-x-3">
            {result.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
            <div>
              <p className={`font-medium ${result.type === 'success' ? 'text-green-900' : 'text-red-900'}`}>
                {result.type === 'success' ? 'Success!' : 'Error!'}
              </p>
              <p className={`text-sm ${result.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                {result.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* What Happens After Deletion */}
      <div className="bg-gray-50 rounded-xl p-6 mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">What happens after deletion?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">What will be deleted:</h4>
            <ul className="text-gray-600 space-y-1">
              <li className="flex items-center">
                <XCircle className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                <span>All attendance records from database</span>
              </li>
              <li className="flex items-center">
                <XCircle className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                <span>Attendance CSV file will be cleared</span>
              </li>
              <li className="flex items-center">
                <XCircle className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                <span>Attendance session cache</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">What will NOT be affected:</h4>
            <ul className="text-gray-600 space-y-1">
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                <span>Student profiles and information</span>
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                <span>Face embeddings and trained model</span>
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                <span>Dataset folder with student images</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteAttendance;