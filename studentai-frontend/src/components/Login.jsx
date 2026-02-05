import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Shield,
  Bot,
  GraduationCap,
  User,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

// Configure Axios base URL
const API_BASE_URL = 'https://student-ai-assistent-wo8x.onrender.com';
axios.defaults.baseURL = API_BASE_URL;

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('student');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    setLoginSuccess(false);

    try {
      // Determine which endpoint to use based on userType
      const endpoint = userType === 'student' ? '/login/student' : '/login/teacher';
      
      // Prepare payload based on userType
      const payload = {
        email: formData.email,
        password: formData.password
      };

      console.log('Making API call to:', endpoint);
      console.log('Payload:', { ...payload, userType });

      // Make API call using Axios
      const response = await axios.post(endpoint, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000 // 10 second timeout
      });

      console.log('Login successful:', response.data);

      // Store token and user data
      const { access_token, token_type, user_type, user_id, name } = response.data;
      
      // Store in localStorage
      localStorage.setItem('token', access_token);
      localStorage.setItem('tokenType', token_type);
      localStorage.setItem('userType', user_type);
      localStorage.setItem('userId', user_id);
      localStorage.setItem('userName', name);
      localStorage.setItem('userEmail', formData.email);
      
      // Store remember me preference
      if (formData.rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }

      // Set Axios default authorization header for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;

      // Show success state
      setLoginSuccess(true);

      // Navigate to dashboard after a brief delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        const status = error.response.status;
        const data = error.response.data;
        
        console.error('Error response:', status, data);
        
        if (status === 401) {
          errorMessage = data.detail || 'Invalid email or password';
        } else if (status === 400) {
          errorMessage = data.detail || 'Invalid request data';
        } else if (status === 404) {
          errorMessage = 'User not found';
        } else if (status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = data.detail || `Error: ${status}`;
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received:', error.request);
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Request setup error:', error.message);
        errorMessage = 'Request failed. Please check your network.';
      }
      
      setErrors({ general: errorMessage });
      
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    setUserType(role);
    setFormData({
      email: role === 'student' ? 'demo.student@university.edu' : 'demo.teacher@university.edu',
      password: 'demopassword123',
      rememberMe: true
    });
  };

  // Handle enter key press for demo login
  const handleKeyPress = (e, role) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleDemoLogin(role);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="md:flex">
            {/* Left Side - Form */}
            <div className="md:w-1/2 p-10">
              <div className="mb-8">
                <Link to="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6">
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Back to Home
                </Link>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <LogIn className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
                    <p className="text-gray-600">Sign in to your account</p>
                  </div>
                </div>
              </div>

              {/* User Type Selection */}
              <div className="mb-8">
                <div className="flex space-x-4 mb-6">
                  <button
                    onClick={() => setUserType('student')}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all duration-300 ${
                      userType === 'student'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-blue-300 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <GraduationCap className="h-5 w-5" />
                      <span className="font-medium">Student</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setUserType('teacher')}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all duration-300 ${
                      userType === 'teacher'
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-purple-300 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <User className="h-5 w-5" />
                      <span className="font-medium">Teacher</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Success Message */}
              {loginSuccess && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center space-x-3 animate-fade-in">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="text-green-800 font-medium">Login Successful!</p>
                    <p className="text-green-600 text-sm">Redirecting to dashboard...</p>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {errors.general && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="text-red-800 font-medium">Login Failed</p>
                    <p className="text-red-600 text-sm">{errors.general}</p>
                  </div>
                </div>
              )}

              {/* Demo Login Buttons */}
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-3">Try demo accounts:</p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleDemoLogin('student')}
                    onKeyPress={(e) => handleKeyPress(e, 'student')}
                    className="flex-1 py-2 px-4 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Student Demo
                  </button>
                  <button
                    onClick={() => handleDemoLogin('teacher')}
                    onKeyPress={(e) => handleKeyPress(e, 'teacher')}
                    className="flex-1 py-2 px-4 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    Teacher Demo
                  </button>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-2 text-gray-500" />
                      Email Address
                    </div>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 transition-all ${
                      errors.email
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                    } ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
                    placeholder={`${userType}@example.com`}
                  />
                  {errors.email && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center">
                      <Lock className="h-4 w-4 mr-2 text-gray-500" />
                      Password
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={isLoading}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 transition-all pr-12 ${
                        errors.password
                          ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                      } ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                    />
                    <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-600">
                      Remember me
                    </label>
                  </div>
                  <Link 
                    to="/forgot-password" 
                    className={`text-sm text-blue-600 hover:text-blue-800 ${
                      isLoading ? 'pointer-events-none opacity-50' : ''
                    }`}
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-4 px-6 rounded-lg font-bold text-white transition-all duration-300 ${
                    userType === 'student'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                  } ${isLoading ? 'opacity-75 cursor-not-allowed' : 'transform hover:scale-105'} ${
                    loginSuccess ? 'bg-gradient-to-r from-green-600 to-green-700' : ''
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Signing In...
                    </div>
                  ) : loginSuccess ? (
                    <div className="flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Success! Redirecting...
                    </div>
                  ) : (
                    <>
                      Sign In as {userType === 'student' ? 'Student' : 'Teacher'}
                      <LogIn className="inline-block ml-2 h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-gray-200">
                <p className="text-center text-gray-600">
                  Don't have an account?{' '}
                  <Link 
                    to="/register" 
                    className={`text-blue-600 hover:text-blue-800 font-semibold ${
                      isLoading ? 'pointer-events-none opacity-50' : ''
                    }`}
                  >
                    Sign up now
                  </Link>
                </p>
              </div>
            </div>

            {/* Right Side - Branding */}
            <div className="md:w-1/2 bg-gradient-to-br from-blue-900 to-purple-900 text-white p-10 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center space-x-3 mb-8">
                  <div className="p-3 bg-white/10 rounded-xl">
                    <Bot className="h-8 w-8 text-cyan-400" />
                  </div>
                  <h2 className="text-2xl font-bold">AI Student Assistant</h2>
                </div>

                <div className="space-y-6">
                  <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-cyan-500/20 rounded-lg">
                        <Shield className="h-6 w-6 text-cyan-400" />
                      </div>
                      <h3 className="text-lg font-bold">Secure Access</h3>
                    </div>
                    <p className="text-blue-200">
                      Your data is protected with JWT tokens and bcrypt password hashing.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-green-500/20 rounded-lg">
                        <GraduationCap className="h-6 w-6 text-green-400" />
                      </div>
                      <h3 className="text-lg font-bold">Personalized Experience</h3>
                    </div>
                    <p className="text-blue-200">
                      Get tailored recommendations based on your academic performance and goals.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-purple-500/20 rounded-lg">
                        <User className="h-6 w-6 text-purple-400" />
                      </div>
                      <h3 className="text-lg font-bold">Role-Based Features</h3>
                    </div>
                    <p className="text-blue-200">
                      Access specialized tools for students and teachers to enhance the learning experience.
                    </p>
                  </div>
                </div>

                {/* API Status Indicator */}
                <div className="mt-8 p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`h-3 w-3 rounded-full ${isLoading ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`}></div>
                      <span className="text-sm">API Status</span>
                    </div>
                    <span className="text-sm text-blue-300">{API_BASE_URL}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-200 text-sm">Need help?</p>
                    <a 
                      href="mailto:support@aistudentassistant.com" 
                      className="text-cyan-400 hover:text-cyan-300"
                    >
                      support@aistudentassistant.com
                    </a>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className={`h-2 w-2 rounded-full ${
                      isLoading ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'
                    }`}></div>
                    <span className="text-sm text-green-400">System Online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;