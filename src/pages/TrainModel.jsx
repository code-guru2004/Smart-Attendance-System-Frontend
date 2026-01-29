import React, { useState, useEffect } from 'react';
import { 
  Cpu, PlayCircle, AlertCircle, CheckCircle, 
  RefreshCw, BarChart3, Clock, Database 
} from 'lucide-react';
import apiService from '../services/api';
import { toast } from 'react-hot-toast';

const TrainModel = () => {
  const [trainingStatus, setTrainingStatus] = useState({
    is_training: false,
    progress: 0,
    message: 'Ready to start training',
    error: null
  });
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalImages: 0,
    lastTrained: null
  });
  const [pollingInterval, setPollingInterval] = useState(null);

  useEffect(() => {
    fetchInitialData();
    return () => {
      if (pollingInterval) clearInterval(pollingInterval);
    };
  }, []);

  const fetchInitialData = async () => {
    try {
      // Check current training status
      const statusRes = await apiService.getTrainingStatus();
      setTrainingStatus(statusRes.data);
      
      // If training is in progress, start polling
      if (statusRes.data.is_training) {
        startPolling();
      }

      // Fetch student stats
      const studentsRes = await apiService.getStudents();
      const totalImages = studentsRes.data.reduce((sum, student) => sum + student.image_count, 0);
      
      setStats({
        totalStudents: studentsRes.data.length,
        totalImages,
        lastTrained: localStorage.getItem('last_trained') || 'Never'
      });
    } catch (error) {
      console.error('Error fetching initial data:', error);
    }
  };

  const startTraining = async () => {
    try {
      const response = await apiService.trainModel();
      
      if (response.data.success) {
        toast.success('Training started successfully!');
        setTrainingStatus({
          is_training: true,
          progress: 0,
          message: 'Starting training process...',
          error: null
        });
        
        // Start polling for updates
        startPolling();
      }
    } catch (error) {
      toast.error('Failed to start training');
      setTrainingStatus(prev => ({
        ...prev,
        error: error.response?.data?.message || 'Training failed to start'
      }));
    }
  };

  const startPolling = () => {
    // Clear existing interval
    if (pollingInterval) clearInterval(pollingInterval);
    
    // Start new polling
    const interval = setInterval(async () => {
      try {
        const response = await apiService.getTrainingStatus();
        setTrainingStatus(response.data);
        
        // If training is complete, stop polling
        if (!response.data.is_training) {
          clearInterval(interval);
          setPollingInterval(null);
          
          // Update last trained time
          localStorage.setItem('last_trained', new Date().toLocaleString());
          localStorage.setItem('model_trained', 'true');
          
          // Refresh stats
          fetchInitialData();
          
          if (!response.data.error) {
            toast.success('Training completed successfully!');
          }
        }
      } catch (error) {
        console.error('Error polling training status:', error);
      }
    }, 10000);
    
    setPollingInterval(interval);
  };

  const stopTraining = () => {
    // Note: You need to implement a stop endpoint in your backend
    toast.warning('Stopping training feature requires backend implementation');
  };

  const getProgressColor = (progress) => {
    if (progress < 30) return 'bg-red-500';
    if (progress < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Train AI Model</h1>
        <p className="text-gray-600">Train the facial recognition model with registered student data</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Students Registered</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalStudents}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Database className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Images</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalImages}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Last Trained</p>
              <p className="text-2xl font-bold text-gray-900">{stats.lastTrained}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Training Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Model Training</h3>
            <p className="text-sm text-gray-600">
              Train the AI model to recognize registered student faces
            </p>
          </div>
          
          <div className="flex space-x-3">
            {!trainingStatus.is_training ? (
              <button
                onClick={startTraining}
                disabled={stats.totalStudents === 0}
                className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                  stats.totalStudents === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <PlayCircle className="w-5 h-5" />
                <span>Start Training</span>
              </button>
            ) : (
              <button
                onClick={stopTraining}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <AlertCircle className="w-5 h-5" />
                <span>Stop Training</span>
              </button>
            )}
            
            <button
              onClick={fetchInitialData}
              className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center space-x-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Training Status */}
        <div className="space-y-4">
          {/* Progress Bar */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm font-medium text-gray-700">{trainingStatus.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(trainingStatus.progress)}`}
                style={{ width: `${trainingStatus.progress}%` }}
              ></div>
            </div>
          </div>

          {/* Status Message */}
          <div className={`p-4 rounded-lg ${
            trainingStatus.error 
              ? 'bg-red-50 border border-red-200' 
              : trainingStatus.is_training
              ? 'bg-blue-50 border border-blue-200'
              : trainingStatus.progress === 100
              ? 'bg-green-50 border border-green-200'
              : 'bg-gray-50 border border-gray-200'
          }`}>
            <div className="flex items-start space-x-3">
              {trainingStatus.error ? (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              ) : trainingStatus.is_training ? (
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
              ) : trainingStatus.progress === 100 ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <Cpu className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`font-medium ${
                  trainingStatus.error 
                    ? 'text-red-800' 
                    : trainingStatus.is_training
                    ? 'text-blue-800'
                    : trainingStatus.progress === 100
                    ? 'text-green-800'
                    : 'text-gray-800'
                }`}>
                  {trainingStatus.error ? 'Error' : trainingStatus.is_training ? 'Training in Progress' : 'Status'}
                </p>
                <p className={`text-sm mt-1 ${
                  trainingStatus.error 
                    ? 'text-red-700' 
                    : trainingStatus.is_training
                    ? 'text-blue-700'
                    : trainingStatus.progress === 100
                    ? 'text-green-700'
                    : 'text-gray-700'
                }`}>
                  {trainingStatus.error || trainingStatus.message}
                </p>
                
                {trainingStatus.is_training && trainingStatus.total_students && (
                  <div className="mt-3 text-sm text-blue-700">
                    <p>Processing: {trainingStatus.processed_students} / {trainingStatus.total_students} students</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Information & Requirements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Training Information */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-gray-600" />
            <span>Training Information</span>
          </h4>
          <ul className="space-y-3">
            <li className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-gray-700">Requires at least 1 registered student</span>
            </li>
            <li className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-gray-700">5 images per student recommended</span>
            </li>
            <li className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-gray-700">Process may take several minutes</span>
            </li>
            <li className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-gray-700">Do not close browser during training</span>
            </li>
          </ul>
        </div>

        {/* Model Specifications */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h4 className="font-semibold text-blue-900 mb-4">Model Specifications</h4>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-blue-800 font-medium">FaceNet Model</p>
              <p className="text-xs text-blue-700">Deep learning model for face recognition</p>
            </div>
            <div>
              <p className="text-sm text-blue-800 font-medium">RetinaFace Detector</p>
              <p className="text-xs text-blue-700">High-accuracy face detection backend</p>
            </div>
            <div>
              <p className="text-sm text-blue-800 font-medium">Cosine Similarity</p>
              <p className="text-xs text-blue-700">Distance metric for face matching</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainModel;