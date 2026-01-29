import React, { useState, useEffect } from 'react';
import { Trash2, Search, UserX, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import apiService from '../services/api';

const DeleteStudent = () => {
  const [searchRoll, setSearchRoll] = useState('');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [result, setResult] = useState(null);
  const [confirmText, setConfirmText] = useState('');

  const searchStudent = async () => {
    if (!searchRoll.trim()) return;
    
    setLoading(true);
    setStudent(null);
    setResult(null);
    
    try {
      const response = await apiService.getStudents({ limit: 100 });
      const students = response.data;
      const foundStudent = students.find(s => s.roll === searchRoll);
      
      if (foundStudent) {
        setStudent(foundStudent);
        setResult(null);
      } else {
        setResult({
          type: 'error',
          message: `Student with roll number "${searchRoll}" not found`
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: 'Failed to search for student'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (confirmText !== 'DELETE') {
      setResult({
        type: 'error',
        message: 'Please type "DELETE" to confirm deletion'
      });
      return;
    }

    setDeleting(true);
    
    try {
      const response = await apiService.deleteStudent(searchRoll);
      
      if (response.data.success) {
        setResult({
          type: 'success',
          message: response.data.message,
          details: response.data.details
        });
        setStudent(null);
        setSearchRoll('');
        setConfirmText('');
      } else {
        setResult({
          type: 'error',
          message: response.data.message
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete student'
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Delete Student</h1>
        <p className="text-gray-600">Permanently delete a student and all their data</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Student</h2>
        <div className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={searchRoll}
              onChange={(e) => setSearchRoll(e.target.value)}
              placeholder="Enter roll number (e.g., 17600122061)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading || deleting}
            />
          </div>
          <button
            onClick={searchStudent}
            disabled={loading || !searchRoll.trim() || deleting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Searching...' : 'Search'}</span>
          </button>
        </div>
      </div>

      {/* Student Details Card */}
      {student && (
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{student.name}</h2>
              <p className="text-gray-600">Roll: {student.roll}</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${student.image_count >= 3 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {student.image_count} images
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Department</p>
              <p className="font-semibold text-gray-900">{student.dept}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Batch</p>
              <p className="font-semibold text-gray-900">{student.batch}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Images</p>
              <p className="font-semibold text-gray-900">{student.image_count}</p>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-red-900 mb-1">⚠️ This action will delete:</h3>
                <ul className="text-red-800 text-sm space-y-1">
                  <li>• Student profile from database</li>
                  <li>• All attendance records for this student</li>
                  <li>• Student's face images from dataset folder</li>
                  <li>• Face embeddings for this student</li>
                </ul>
              </div>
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
                  <span>Deleting Student...</span>
                </>
              ) : (
                <>
                  <UserX className="w-5 h-5" />
                  <span>Delete Student Permanently</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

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
              {result.details && result.type === 'success' && (
                <div className="mt-2 text-xs text-green-700">
                  <p>• Student: {result.details.student_name}</p>
                  <p>• Roll: {result.details.roll_number}</p>
                  <p>• Attendance records deleted: {result.details.attendance_records_deleted}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeleteStudent;