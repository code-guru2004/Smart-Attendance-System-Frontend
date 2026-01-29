import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Layout/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import MarkAttendance from './pages/MarkAttendance';
import AttendanceRecords from './pages/AttendanceRecords';
import StudentRegistration from './pages/StudentRegistration';
import StudentList from './pages/StudentList';
import TrainModel from './pages/TrainModel';
import Stats from './pages/Stats';
import DeleteAttendance from './pages/DeleteAttendance';
import DeleteStudent from './pages/DeleteStudent';
import DeleteAttendanceRecord from './pages/DeleteAttendanceRecord';
import DeveloperTool from './pages/DeveloperTool';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pb-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/mark-attendance" element={<MarkAttendance />} />
            <Route path="/attendance-records" element={<AttendanceRecords />} />
            <Route path="/student-registration" element={<StudentRegistration />} />
            <Route path="/student-list" element={<StudentList />} />
            <Route path="/train-model" element={<TrainModel />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/developer-tool" element={<DeveloperTool />} />
            <Route path='/delete-attendance' element={<DeleteAttendance />} />
            <Route path="/admin/delete-student" element={<DeleteStudent />} />
            <Route path="/admin/delete-attendance" element={<DeleteAttendanceRecord />} />
          </Routes>
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;