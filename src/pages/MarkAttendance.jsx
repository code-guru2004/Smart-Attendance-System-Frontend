import React, { useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, CheckCircle, XCircle, User, Clock, Calendar } from 'lucide-react';
import apiService from '../services/api';
import { toast } from 'react-hot-toast';

const MarkAttendance = () => {
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: "user"
  };

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImgSrc(imageSrc);
    setResult(null);
  };

  const retake = () => {
    setImgSrc(null);
    setResult(null);
  };

  const submitAttendance = async () => {
    if (!imgSrc) return;
    
    setLoading(true);
    try {
      // Convert base64 to blob
      const blob = await fetch(imgSrc).then(res => res.blob());
      
      // Submit to API
      const response = await apiService.markAttendance(blob);
      
      setResult({
        success: response.data.success,
        message: response.data.message,
        student: response.data.student,
        attendance: response.data.attendance
      });

      if (response.data.success) {
        toast.success('Attendance marked successfully!');
        fetchRecentAttendance();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark attendance');
      setResult({
        success: false,
        message: error.response?.data?.message || 'Error occurred'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentAttendance = async () => {
    try {
      const response = await apiService.getAttendance();
      const recent = response.data.slice(-5).reverse();
      setRecentRecords(recent);
    } catch (error) {
      console.error('Error fetching recent attendance:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mark Attendance</h1>
        <p className="text-gray-600">Use your camera to mark attendance with facial recognition</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Camera */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            {!imgSrc ? (
              <div>
                <div className="mb-6">
                  <div className="flex items-center space-x-2 text-blue-600 mb-2">
                    <Camera className="w-5 h-5" />
                    <span className="font-medium">Camera Preview</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">
                    Position your face clearly in the frame. Ensure good lighting and look directly at the camera.
                  </p>
                </div>
                
                <div className="relative rounded-lg overflow-hidden border-2 border-blue-300">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={videoConstraints}
                    className="w-full"
                  />
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                    <div className="flex items-center space-x-2 bg-black/50 text-white px-4 py-2 rounded-full">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-sm">Live</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <button
                    onClick={capture}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 mx-auto"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Capture Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="flex items-center space-x-2 text-green-600 mb-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Captured Photo</span>
                  </div>
                </div>
                
                <div className="relative rounded-lg overflow-hidden border-2 border-green-300 mb-6">
                  <img 
                    src={imgSrc} 
                    alt="Captured" 
                    className="w-full"
                  />
                </div>
                
                <div className="flex space-x-4">
                  <button
                    onClick={retake}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:border-gray-400 hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <RefreshCw className="w-5 h-5" />
                    <span>Retake Photo</span>
                  </button>
                  <button
                    onClick={submitAttendance}
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>Submit Attendance</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Result Display */}
          {result && (
            <div className={`mt-6 rounded-xl p-6 ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-start space-x-3">
                {result.success ? (
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                )}
                <div>
                  <h3 className={`font-semibold ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                    {result.success ? 'Success!' : 'Error'}
                  </h3>
                  <p className={`mt-1 ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                    {result.message}
                  </p>
                  
                  {result.student && (
                    <div className="mt-4 p-4 bg-white rounded-lg border">
                      <div className="flex items-center space-x-3 mb-3">
                        <User className="w-5 h-5 text-blue-600" />
                        <h4 className="font-medium text-gray-900">Student Details</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-sm text-gray-500">Name</p>
                          <p className="font-medium">{result.student.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Roll Number</p>
                          <p className="font-medium">{result.student.roll}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Department</p>
                          <p className="font-medium">{result.student.dept}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Confidence</p>
                          <p className="font-medium">
                            {result.student.confidence 
                              ? `${(result.student.confidence * 100).toFixed(1)}%`
                              : 'N/A'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Recent Attendance & Instructions */}
        <div className="space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
            <h3 className="font-semibold text-blue-900 mb-4 flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>Instructions</span>
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm text-blue-800">Ensure good lighting on your face</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm text-blue-800">Remove glasses or hats if possible</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm text-blue-800">Look directly at the camera</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm text-blue-800">Maintain a neutral expression</span>
              </li>
            </ul>
          </div>

          {/* Recent Attendance */}
          {/* <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-gray-600" />
              <span>Recent Attendance</span>
            </h3>
            
            {recentRecords.length > 0 ? (
              <div className="space-y-3">
                {recentRecords.map((record, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{record.Name}</p>
                      <p className="text-sm text-gray-500">{record.Roll}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{record.Time}</p>
                      <p className="text-xs text-gray-500">{record.Date}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent attendance records</p>
            )}
            
            <button
              onClick={fetchRecentAttendance}
              className="mt-4 w-full py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Refresh List
            </button>
          </div> */}
        </div>
        
      </div>
    </div>
  );
};

export default MarkAttendance;