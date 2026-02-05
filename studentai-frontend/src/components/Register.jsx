import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  UserPlus, 
  GraduationCap, 
  User, 
  Mail, 
  Lock, 
  BookOpen, 
  Hash,
  Building,
  Calendar,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  ArrowRight
} from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

   const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    // Common fields
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    
    // Student specific
    rollNo: '',
    branch: '',
    currentSem: '',
    
    // Teacher specific
    subjects: ''
  });

  const roles = [
    {
      id: 'student',
      title: 'Student',
      description: 'Get personalized AI assistance, track your progress, and receive academic guidance',
      icon: <GraduationCap className="h-8 w-8" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'teacher',
      title: 'Teacher',
      description: 'Manage student records, enter marks, and provide academic support',
      icon: <User className="h-8 w-8" />,
      color: 'from-purple-500 to-pink-500'
    }
  ];

  const branches = [
    'Computer Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electronics & Communication',
    'Information Technology',
    'Artificial Intelligence',
    'Data Science'
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    // Reset form when switching roles
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      rollNo: '',
      branch: '',
      currentSem: '',
      subjects: ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
// Configure Axios base URL
const API_BASE_URL = 'https://student-ai-assistent-wo8x.onrender.com';
axios.defaults.baseURL = API_BASE_URL;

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

  // password match check
  if (formData.password !== formData.confirmPassword) {
    setErrors({ confirmPassword: 'Passwords do not match' });
    return;
  }

  setIsLoading(true);
  setErrors({});

  try {
    const endpoint =
      selectedRole === 'student'
        ? 'https://student-ai-assistent-wo8x.onrender.com/register/student'
        : 'https://student-ai-assistent-wo8x.onrender.com/register/teacher';

    let payload;

    if (selectedRole === 'student') {
      payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        roll_no: formData.rollNo.trim(),     // MUST be roll_no
        branch: formData.branch.trim(),
        current_sem: Number(formData.currentSem) // MUST be number
      };
    } else {
      payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        subjects: formData.subjects
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      };
    }

    console.log('FINAL payload →', payload);

    const response = await axios.post(endpoint, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('Registration successful:', response.data);

    setRegistrationSuccess(true);

    setTimeout(() => {
      navigate('/login');
    }, 2000);

  } catch (error) {
    console.error('Registration error:', error.response?.data || error);

    let message = 'Registration failed';

    if (error.response?.data?.detail) {
      message = error.response.data.detail;
    }

    setErrors({ general: message });
  } finally {
    setIsLoading(false);
  }
};


  const renderStudentForm = () => (
    <>
      <div className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <User className="h-4 w-4 mr-2 text-blue-600" />
              Full Name
            </div>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            placeholder="Enter your full name"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-2 text-blue-600" />
              Email Address
            </div>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            placeholder="student@example.com"
            required
          />
        </div>

        {/* Roll Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <Hash className="h-4 w-4 mr-2 text-blue-600" />
              Roll Number
            </div>
          </label>
          <input
            type="text"
            name="rollNo"
            value={formData.rollNo}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            placeholder="Enter your roll number"
            required
          />
        </div>

        {/* Branch and Semester */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center">
                <Building className="h-4 w-4 mr-2 text-blue-600" />
                Branch
              </div>
            </label>
            <select
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            >
              <option value="">Select your branch</option>
              {branches.map((branch, index) => (
                <option key={index} value={branch}>{branch}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                Current Semester
              </div>
            </label>
            <select
              name="currentSem"
              value={formData.currentSem}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              required
            >
              <option value="">Select semester</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <Lock className="h-4 w-4 mr-2 text-blue-600" />
              Password
            </div>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all pr-12"
              placeholder="Create a strong password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Must be at least 8 characters with letters, numbers, and symbols
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all pr-12"
              placeholder="Confirm your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  const renderTeacherForm = () => (
    <>
      <div className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <User className="h-4 w-4 mr-2 text-purple-600" />
              Full Name
            </div>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            placeholder="Enter your full name"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-2 text-purple-600" />
              Email Address
            </div>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            placeholder="teacher@example.com"
            required
          />
        </div>

        {/* Subjects */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <BookOpen className="h-4 w-4 mr-2 text-purple-600" />
              Subjects (comma separated)
            </div>
          </label>
          <input
            type="text"
            name="subjects"
            value={formData.subjects}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            placeholder="Mathematics, Physics, Computer Science"
            required
          />
          <p className="text-xs text-gray-500 mt-2">
            Enter subjects separated by commas
          </p>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center">
              <Lock className="h-4 w-4 mr-2 text-purple-600" />
              Password
            </div>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all pr-12"
              placeholder="Create a strong password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all pr-12"
              placeholder="Confirm your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="md:flex">
            {/* Left Side - Branding */}
            <div className="md:w-2/5 bg-gradient-to-br from-blue-900 to-purple-900 text-white p-10 flex flex-col justify-between">
              <div>
                <Link to="/" className="inline-flex items-center text-blue-200 hover:text-white mb-8">
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Back to Home
                </Link>
                <div className="mb-8">
                  <div className="inline-flex items-center space-x-3 mb-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <UserPlus className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl font-bold">Join Our Platform</h1>
                  </div>
                  <p className="text-blue-200">
                    Create your account to access AI-powered academic assistance and personalized learning tools.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Check className="h-5 w-5 text-green-400" />
                    </div>
                    <span>Personalized AI Assistance</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Check className="h-5 w-5 text-green-400" />
                    </div>
                    <span>Academic Performance Tracking</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Check className="h-5 w-5 text-green-400" />
                    </div>
                    <span>Secure & Private Data</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/20">
                <p className="text-blue-200">
                  Already have an account?{' '}
                  <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold">
                    Sign In
                  </Link>
                </p>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="md:w-3/5 p-10">
              {!selectedRole ? (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Your Role</h2>
                  <p className="text-gray-600 mb-8">Choose how you'll use our platform</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {roles.map((role) => (
                      <button
                        key={role.id}
                        onClick={() => handleRoleSelect(role.id)}
                        className={`group bg-gradient-to-br ${role.color} p-6 rounded-2xl text-white text-left transition-all duration-300 transform hover:scale-105 hover:shadow-xl`}
                      >
                        <div className="mb-4">
                          <div className="p-3 bg-white/20 rounded-xl w-fit group-hover:rotate-12 transition-transform">
                            {role.icon}
                          </div>
                        </div>
                        <h3 className="text-xl font-bold mb-2">{role.title}</h3>
                        <p className="text-white/90 text-sm">{role.description}</p>
                        <div className="mt-4 flex items-center text-sm">
                          <span>Continue as {role.title}</span>
                          <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-2 transition-transform" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        Register as {selectedRole === 'student' ? 'Student' : 'Teacher'}
                      </h2>
                      <p className="text-gray-600">Fill in your details to get started</p>
                    </div>
                    <button
                      onClick={() => setSelectedRole(null)}
                      className="text-gray-500 hover:text-gray-700 flex items-center text-sm"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1" />
                      Change Role
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    {selectedRole === 'student' ? renderStudentForm() : renderTeacherForm()}

                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        id="terms"
                        required
                        className="mt-1"
                      />
                      <label htmlFor="terms" className="text-sm text-gray-600">
                        I agree to the{' '}
                        <Link to="/terms" className="text-blue-600 hover:text-blue-800">
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy" className="text-blue-600 hover:text-blue-800">
                          Privacy Policy
                        </Link>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className={`w-full py-4 px-6 rounded-lg font-bold text-white transition-all duration-300 transform hover:scale-105 ${
                        selectedRole === 'student'
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700'
                          : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                      }`}
                    >
                      Create Account
                      <ArrowRight className="inline-block ml-2 h-5 w-5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;