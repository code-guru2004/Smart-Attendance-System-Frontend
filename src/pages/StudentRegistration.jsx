import React, { useState, useRef, useCallback } from 'react';
import { 
  UserPlus, Camera, Upload, AlertCircle, CheckCircle, 
  X, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Import Webcam correctly
import Webcam from "react-webcam";


const StudentRegistration = () => {
  const [formData, setFormData] = useState({
    roll: '',
    name: '',
    dept: '',
    batch: ''
  });
  const [loading, setLoading] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState(null);
  const [captureMethod, setCaptureMethod] = useState('upload'); // Default to upload
  const [uploadedImages, setUploadedImages] = useState([]);
  const [webcamImages, setWebcamImages] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);
  
  // Webcam ref with proper initialization
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  const departments = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const batches = ['2024', '2023', '2022', '2021', '2020'];

  // Webcam video constraints
  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: "user"
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Filter valid image files
    const validFiles = files.filter(file => 
      file.type.startsWith('image/') && 
      ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)
    );

    if (validFiles.length !== files.length) {
      toast.error('Only JPG, JPEG, and PNG files are allowed');
    }

    // Keep only 5 images
    const newImages = [...uploadedImages, ...validFiles].slice(0, 5);
    setUploadedImages(newImages);
    
    if (newImages.length >= 3) {
      toast.success(`${newImages.length} images selected. Minimum 3 required.`);
    }
    
    // Reset file input
    e.target.value = '';
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const removeUploadedImage = (index) => {
    const newImages = [...uploadedImages];
    newImages.splice(index, 1);
    setUploadedImages(newImages);
  };

  // Capture image from webcam
  const captureImage = useCallback(() => {
    if (!webcamRef.current) {
      toast.error('Webcam not initialized');
      return;
    }
    
    try {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        // Convert base64 to blob
        fetch(imageSrc)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], `capture_${webcamImages.length + 1}.jpg`, { 
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            const newImages = [...webcamImages, file].slice(0, 5);
            setWebcamImages(newImages);
            setCaptureCount(newImages.length);
            
            if (newImages.length >= 3) {
              toast.success(`${newImages.length} images captured! Minimum 3 required.`);
            }
          })
          .catch(error => {
            console.error('Error capturing image:', error);
            toast.error('Failed to capture image');
          });
      }
    } catch (error) {
      console.error('Webcam capture error:', error);
      toast.error('Failed to capture image from webcam');
    }
  }, [webcamImages.length]);

  const startWebcamCapture = () => {
    setIsCapturing(true);
    setWebcamImages([]);
    setCaptureCount(0);
  };

  const stopWebcamCapture = () => {
    setIsCapturing(false);
    if (webcamImages.length < 3) {
      toast.warning(`Only ${webcamImages.length} images captured. Minimum 3 required.`);
    }
  };

  const removeWebcamImage = (index) => {
    const newImages = [...webcamImages];
    newImages.splice(index, 1);
    setWebcamImages(newImages);
    setCaptureCount(newImages.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form fields
    if (!formData.roll || !formData.name || !formData.dept || !formData.batch) {
      toast.error('Please fill all required fields');
      return;
    }

    // Get images based on selected method
    let images = [];
    if (captureMethod === 'webcam') {
      images = webcamImages;
    } else {
      images = uploadedImages;
    }

    // Validate images
    if (images.length < 3) {
      toast.error(`Minimum 3 images required. You have ${images.length} images.`);
      return;
    }

    setLoading(true);
    setRegistrationStatus(null);

    try {
      // Create FormData object
      const formDataToSend = new FormData();
      
      // Append form data
      formDataToSend.append('roll', formData.roll);
      formDataToSend.append('name', formData.name);
      formDataToSend.append('dept', formData.dept);
      formDataToSend.append('batch', formData.batch);

      // Append images with proper naming (image_1, image_2, etc.)
      images.forEach((image, index) => {
        formDataToSend.append(`image_${index + 1}`, image);
      });

      // Send to backend
      const response = await fetch('http://127.0.0.1:5000/register', {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setRegistrationStatus({
          success: true,
          message: data.message,
          data: data.data
        });
        
        toast.success('Student registered successfully!');
        
        // Reset form
        setFormData({
          roll: '',
          name: '',
          dept: '',
          batch: ''
        });
        setUploadedImages([]);
        setWebcamImages([]);
        setCaptureCount(0);
        setIsCapturing(false);
      } else {
        throw new Error(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setRegistrationStatus({
        success: false,
        message: error.message || 'Registration failed. Please try again.'
      });
      toast.error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      roll: '',
      name: '',
      dept: '',
      batch: ''
    });
    setUploadedImages([]);
    setWebcamImages([]);
    setCaptureCount(0);
    setIsCapturing(false);
    setRegistrationStatus(null);
  };

  // Alternative: Simple Webcam Component without react-webcam
  const SimpleWebcamPreview = () => (
    <div className="relative rounded-lg overflow-hidden border-2 border-blue-300 bg-gray-900">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-white text-center">
          <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Webcam preview not available</p>
          <p className="text-xs opacity-75">Using mock capture</p>
        </div>
      </div>
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center space-x-2 bg-black/50 text-white px-4 py-2 rounded-full">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-sm">Mock Preview - {captureCount}/5 captured</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Registration</h1>
        <p className="text-gray-600">Register new students with facial images from frontend</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Form and Image Capture */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {/* Roll Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    University Roll Number *
                  </label>
                  <input
                    type="text"
                    name="roll"
                    value={formData.roll}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    placeholder="Enter roll number"
                    required
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    placeholder="Enter full name"
                    required
                  />
                </div>

                {/* Department and Batch */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department *
                    </label>
                    <select
                      name="dept"
                      value={formData.dept}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Batch *
                    </label>
                    <select
                      name="batch"
                      value={formData.batch}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                      required
                    >
                      <option value="">Select Batch</option>
                      {batches.map(batch => (
                        <option key={batch} value={batch}>{batch}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Image Capture Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Image Capture Method *
                  </label>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <button
                      type="button"
                      onClick={() => {
                        setCaptureMethod('webcam');
                        setIsCapturing(false);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all ${captureMethod === 'webcam' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-gray-400'}`}
                    >
                      <div className="flex flex-col items-center">
                        <Camera className="w-6 h-6 mb-2" />
                        <span className="font-medium">Use Webcam</span>
                        <span className="text-sm text-gray-500 mt-1">Capture live</span>
                      </div>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setCaptureMethod('upload');
                        setIsCapturing(false);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all ${captureMethod === 'upload' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 hover:border-gray-400'}`}
                    >
                      <div className="flex flex-col items-center">
                        <Upload className="w-6 h-6 mb-2" />
                        <span className="font-medium">Upload Images</span>
                        <span className="text-sm text-gray-500 mt-1">From computer</span>
                      </div>
                    </button>
                  </div>

                  {/* Image Capture/Upload Area */}
                  <div className="mt-6">
                    {captureMethod === 'webcam' ? (
                      <div className="space-y-4">
                        {!isCapturing ? (
                          <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
                            <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600 mb-4">Capture live images using your webcam</p>
                            <button
                              type="button"
                              onClick={startWebcamCapture}
                              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 mx-auto"
                            >
                              <Camera className="w-5 h-5" />
                              <span>Start Webcam Capture</span>
                            </button>
                            <p className="text-sm text-gray-500 mt-2">
                              Minimum 3 images required (max 5)
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {Webcam ? (
                              <div className="relative rounded-lg overflow-hidden border-2 border-blue-300">
                                <Webcam
                                  audio={false}
                                  ref={webcamRef}
                                  screenshotFormat="image/jpeg"
                                  videoConstraints={videoConstraints}
                                  // mirrored={false}
                                  className="w-full unmirrored"
                                />

                                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                                  <div className="flex items-center space-x-2 bg-black/50 text-white px-4 py-2 rounded-full">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm">Live - {captureCount}/5 captured</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <SimpleWebcamPreview />
                            )}
                            
                            <div className="flex space-x-4">
                              <button
                                type="button"
                                onClick={captureImage}
                                disabled={captureCount >= 5}
                                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                              >
                                <Camera className="w-5 h-5" />
                                <span>Capture Image ({captureCount}/5)</span>
                              </button>
                              <button
                                type="button"
                                onClick={stopWebcamCapture}
                                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:border-gray-400 hover:bg-gray-50 transition-colors"
                              >
                                Stop Capture
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Captured Images Preview */}
                        {webcamImages.length > 0 && (
                          <div className="mt-6">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-medium text-gray-900">
                                Captured Images ({webcamImages.length}/5)
                              </h4>
                              <button
                                type="button"
                                onClick={() => setWebcamImages([])}
                                className="text-sm text-red-600 hover:text-red-700"
                              >
                                Clear All
                              </button>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                              {webcamImages.map((image, index) => (
                                <div key={index} className="relative group">
                                  <img
                                    src={URL.createObjectURL(image)}
                                    alt={`Captured ${index + 1}`}
                                    className="w-full h-20 object-cover rounded-lg border border-gray-300 group-hover:opacity-75 transition-opacity"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeWebcamImage(index)}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <div className="text-xs text-center mt-1 text-gray-600">
                                    #{index + 1}
                                  </div>
                                </div>
                              ))}
                              {Array.from({ length: 5 - webcamImages.length }).map((_, index) => (
                                <div 
                                  key={`empty-${index}`} 
                                  className="h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center"
                                >
                                  <span className="text-gray-400 text-sm">Empty</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div 
                          onClick={triggerFileInput}
                          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                        >
                          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                          <p className="text-sm text-gray-500 mb-4">
                            JPG, JPEG, PNG files (Minimum 3, Maximum 5 images)
                          </p>
                          <div className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors inline-block">
                            Choose Images
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            id="image-upload"
                            multiple
                            accept=".jpg,.jpeg,.png"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </div>

                        {/* Uploaded Images Preview */}
                        {uploadedImages.length > 0 && (
                          <div className="mt-6">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-medium text-gray-900">
                                Uploaded Images ({uploadedImages.length}/5)
                              </h4>
                              <button
                                type="button"
                                onClick={() => setUploadedImages([])}
                                className="text-sm text-red-600 hover:text-red-700"
                              >
                                Clear All
                              </button>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                              {uploadedImages.map((image, index) => (
                                <div key={index} className="relative group">
                                  <img
                                    src={URL.createObjectURL(image)}
                                    alt={`Uploaded ${index + 1}`}
                                    className="w-full h-20 object-cover rounded-lg border border-gray-300 group-hover:opacity-75 transition-opacity"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeUploadedImage(index)}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <div className="text-xs text-center mt-1 text-gray-600 truncate px-1">
                                    {image.name.length > 10 
                                      ? `${image.name.substring(0, 8)}...` 
                                      : image.name}
                                  </div>
                                </div>
                              ))}
                              {Array.from({ length: 5 - uploadedImages.length }).map((_, index) => (
                                <div 
                                  key={`empty-${index}`} 
                                  className="h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center"
                                >
                                  <span className="text-gray-400 text-sm">Empty</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 flex space-x-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:border-gray-400 hover:bg-gray-50 transition-colors flex items-center space-x-2"
                  >
                    <RefreshCw className="w-5 h-5" />
                    <span>Reset Form</span>
                  </button>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Registering...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-5 h-5" />
                        <span>Register Student</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Registration Status */}
            {registrationStatus && (
              <div className={`mt-6 p-4 rounded-lg ${registrationStatus.success 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'}`}
              >
                <div className="flex items-start space-x-3">
                  {registrationStatus.success ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`font-medium ${registrationStatus.success ? 'text-green-800' : 'text-red-800'}`}>
                      {registrationStatus.message}
                    </p>
                    {registrationStatus.data && (
                      <div className="mt-3 p-3 bg-white rounded border">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Roll Number</p>
                            <p className="font-medium">{registrationStatus.data.roll}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Name</p>
                            <p className="font-medium">{registrationStatus.data.name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Department</p>
                            <p className="font-medium">{registrationStatus.data.dept}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Images Saved</p>
                            <p className="font-medium">{registrationStatus.data.image_count}</p>
                          </div>
                        </div>
                        {registrationStatus.success && (
                          <div className="mt-3 text-sm text-gray-600">
                            <p>Student folder created at: <code>dataset/{registrationStatus.data.batch}/{registrationStatus.data.dept}/{registrationStatus.data.roll}_{registrationStatus.data.name}</code></p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Instructions */}
        <div className="space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
            <h3 className="font-semibold text-blue-900 mb-4">How to Register</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">1</span>
                <span className="text-sm text-blue-800">Fill all student details (Roll, Name, Department, Batch)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">2</span>
                <span className="text-sm text-blue-800">Choose image method: Webcam or Upload</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">3</span>
                <span className="text-sm text-blue-800">Provide minimum 3 facial images (maximum 5)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">4</span>
                <span className="text-sm text-blue-800">Click "Register Student" to save data</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">5</span>
                <span className="text-sm text-blue-800">Train the model for face recognition</span>
              </li>
            </ul>
          </div>

          {/* Image Requirements */}
          <div className="bg-green-50 rounded-xl p-6 border border-green-100">
            <h3 className="font-semibold text-green-900 mb-4">Image Requirements</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-green-800">Face should be clearly visible (60-80% of image)</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-green-800">Good lighting, no shadows on face</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-green-800">Capture different angles and expressions</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-green-800">Use high-quality images (min 640x480)</span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-purple-50 rounded-xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-900 mb-4">Best Practices</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-800">Use natural light if possible</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-800">Maintain consistent distance from camera</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-800">Avoid extreme facial expressions</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-800">Remove glasses/hats for better accuracy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRegistration;