import React, { useState, useEffect } from 'react';
import { Trash2, Search, Calendar, Clock, User, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import apiService from '../services/api';

const DeleteAttendanceRecord = () => {
  const [attendanceId, setAttendanceId] = useState('');
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [result, setResult] = useState(null);
  const [confirmText, setConfirmText] = useState('');
  const [attendanceList, setAttendanceList] = useState([]);

  // Fetch recent attendance records
  useEffect(() => {
    fetchRecentAttendance();
  }, []);

  const fetchRecentAttendance = async () => {
    try {
      const response = await apiService.getAttendance({ limit: 20 });
      setAttendanceList(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    }
  };

  const searchRecord = async () => {
    if (!attendanceId.trim()) return;
    
    setLoading(true);
    setRecord(null);
    setResult(null);
    
    try {
      const response = await apiService.getAttendance({ limit: 100 });
      const records = response.data.data || [];
      
      // Try to find by ID first, then by roll number
      const foundRecord = records.find(r => 
        r.id === parseInt(attendanceId) || 
        r.Roll === attendanceId
      );
      
      if (foundRecord) {
        setRecord(foundRecord);
      } else {
        setResult({
          type: 'error',
          message: `Attendance record not found`
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: 'Failed to search for attendance record'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    console.log("click");
    
    if (!record || !record.id) {
      setResult({
        type: 'error',
        message: 'No record selected for deletion'
      });
      return;
    }

    if (confirmText !== 'DELETE') {
      setResult({
        type: 'error',
        message: 'Please type "DELETE" to confirm deletion'
      });
      return;
    }

    setDeleting(true);
    
    try {
        console.log("Deleted record",record);
        
      const response = await apiService.deleteAttendanceRecord(record.id);
      
      if (response.data.success) {
        setResult({
          type: 'success',
          message: response.data.message,
          details: response.data.details
        });
        setRecord(null);
        setAttendanceId('');
        setConfirmText('');
        fetchRecentAttendance(); // Refresh the list
      } else {
        setResult({
          type: 'error',
          message: response.data.message
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete attendance record'
      });
    } finally {
      setDeleting(false);
    }
  };

  const selectRecordFromList = (record) => {
    console.log(record);
    
    setRecord(record);
    setAttendanceId(record.id || '');
    setResult(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Delete Attendance Record</h1>
        <p className="text-gray-600">Delete specific attendance records</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Search and Recent Records */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Record</h2>
            <div className="flex space-x-4 mb-6">
              <div className="flex-1">
                <input
                  type="text"
                  value={attendanceId}
                  onChange={(e) => setAttendanceId(e.target.value)}
                  placeholder="Enter record ID or roll number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading || deleting}
                />
              </div>
              <button
                onClick={searchRecord}
                disabled={loading  || deleting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Searching...' : 'Search'}</span>
              </button>
            </div>

            {/* Recent Records */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Recent Attendance Records</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {attendanceList.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => selectRecordFromList(item)}
                    className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                      record?.id === item.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{item.Name}</p>
                        <p className="text-sm text-gray-600">Roll: {item.Roll}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{item.Date}</p>
                        <p className="text-xs text-gray-600">{item.Time}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="px-2 py-1 text-xs bg-gray-100 rounded">{item.Dept}</span>
                      <span className="px-2 py-1 text-xs bg-gray-100 rounded">{item.Batch}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Record Details and Deletion */}
        <div>
          {record && (
            <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Selected Record</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <User className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-gray-900">{record.Name}</p>
                    <p className="text-sm text-gray-600">Roll: {record.Roll}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <Calendar className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium text-gray-900">{record.Date}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-600">Time</p>
                      <p className="font-medium text-gray-900">{record.Time}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Department & Batch</p>
                    <p className="font-medium text-gray-900">{record.Dept} • {record.Batch}</p>
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">
                    This will permanently delete this attendance record. This action cannot be undone.
                  </p>
                </div>
              </div>

              {/* Confirmation */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type <span className="font-bold text-red-600">DELETE</span> to confirm
                  </label>
                  <input
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Type DELETE here"
                    disabled={deleting}
                  />
                </div>

                <button
                  onClick={handleDelete}
                  disabled={deleting || confirmText !== 'DELETE'}
                  className={`
                    w-full py-3 rounded-lg font-medium flex items-center justify-center space-x-2
                    ${confirmText === 'DELETE' && !deleting
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  {deleting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-5 h-5" />
                      <span>Delete This Record</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Result Message */}
          {result && (
            <div className={`mt-6 rounded-xl p-4 ${result.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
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
                  {result.details && result.type === 'success' && (
                    <div className="mt-2 text-xs text-green-700">
                      <p>• Deleted record for: {result.details.student_name}</p>
                      <p>• Date: {result.details.date} at {result.details.time}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteAttendanceRecord;