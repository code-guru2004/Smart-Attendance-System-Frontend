import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API Endpoints
export const apiService = {
  // Home/Status
  checkStatus: () => api.get('/'),
  
  // Training
  trainModel: () => api.post('/train'),
  getTrainingStatus: () => api.get('/training_status'),
  
  // Student Registration
  registerStudent: (formData) => api.post('/register', formData),
  
  // Attendance
  markAttendance: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return api.post('/mark_attendance_auto', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  getAttendance: (params = {}) => api.get('/attendance', { params }),
  
  // Students
  getStudents: () => api.get('/students'),
  checkHealth: () => api.get('/health'),
  getStats: () => api.get('/stats'),

  // In your apiService object
  deleteAllAttendance: () => api.delete(`/attendance/delete-all`),

  // In your apiService object
deleteStudent: (rollNumber) => api.delete(`/students/${rollNumber}`),
deleteAttendanceRecord: (attendanceId) => api.delete(`/attendance/${attendanceId}`),
deleteStudentAttendance: (rollNumber) => api.delete(`/students/${rollNumber}/attendance`),

};

export default apiService;