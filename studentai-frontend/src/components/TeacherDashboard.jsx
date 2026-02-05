import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  MessageSquare, 
  FileText, 
  PlusCircle,
  Search,
  ChevronRight,
  BarChart3,
  Award,
  Calendar,
  Filter,
  Download,
  Eye
} from 'lucide-react';
import api from './api';

const TeacherDashboard = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showEnterMarks, setShowEnterMarks] = useState(false);
  const [marksForm, setMarksForm] = useState({
    subject: '',
    marks: '',
    remarks: '',
    semester: ''
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/get/students');
        setStudents(response.data);
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'students', label: 'Students', icon: <Users className="h-5 w-5" /> },
    { id: 'enter-marks', label: 'Enter Marks', icon: <PlusCircle className="h-5 w-5" /> },
    { id: 'subjects', label: 'My Subjects', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'chatbot', label: 'AI Assistant', icon: <MessageSquare className="h-5 w-5" /> },
  ];

  const handleEnterMarks = async (studentId) => {
    try {
      const response = await api.post(`/enter/marks/${studentId}`, marksForm);
      alert('Marks entered successfully!');
      setShowEnterMarks(false);
      setMarksForm({ subject: '', marks: '', remarks: '', semester: '' });
      setSelectedStudent(null);
    } catch (error) {
      console.error('Error entering marks:', error);
      alert(error.response?.data?.detail || 'Failed to enter marks');
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Students</p>
              <p className="text-3xl font-bold mt-2">{students.length}</p>
            </div>
            <Users className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            Across all branches
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Subjects</p>
              <p className="text-3xl font-bold mt-2">{userData.subjects?.length || 0}</p>
            </div>
            <BookOpen className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            You're teaching
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Marks Entered</p>
              <p className="text-3xl font-bold mt-2">128</p>
            </div>
            <FileText className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            This semester
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Pending</p>
              <p className="text-3xl font-bold mt-2">24</p>
            </div>
            <Calendar className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            Marks to be entered
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setActiveTab('enter-marks')}
            className="bg-blue-50 hover:bg-blue-100 p-4 rounded-xl border border-blue-200 transition-all group text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <PlusCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Enter Marks</p>
                  <p className="text-sm text-gray-600">Add student marks</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600" />
            </div>
          </button>

          <Link
            to="/chat"
            className="bg-purple-50 hover:bg-purple-100 p-4 rounded-xl border border-purple-200 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">AI Assistant</p>
                  <p className="text-sm text-gray-600">Get teaching support</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600" />
            </div>
          </Link>

          <button
            onClick={() => setActiveTab('students')}
            className="bg-green-50 hover:bg-green-100 p-4 rounded-xl border border-green-200 transition-all group text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">View Students</p>
                  <p className="text-sm text-gray-600">Manage students</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-green-600" />
            </div>
          </button>
        </div>
      </div>

      {/* Recent Students */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">Recent Students</h3>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View All
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Name</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Roll No</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Branch</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Semester</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 5).map((student) => (
                  <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{student.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.roll_no}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.branch}</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        Sem {student.current_sem}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => {
                          setSelectedStudent(student);
                          setShowEnterMarks(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Enter Marks
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No students found</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderStudents = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Students</h2>
          <p className="text-gray-600">Manage all student records</p>
        </div>
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg">
            <Filter className="h-5 w-5" />
            <span>Filter</span>
          </button>
          <button className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            <Download className="h-5 w-5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading students...</p>
        </div>
      ) : students.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Name</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Roll No</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Branch</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Semester</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">{student.name.charAt(0)}</span>
                      </div>
                      <span className="font-medium text-gray-900">{student.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{student.email}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{student.roll_no}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">
                      {student.branch}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                      Sem {student.current_sem}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          setSelectedStudent(student);
                          setShowEnterMarks(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Enter Marks
                      </button>
                      <button
                        onClick={() => {/* View marks */}}
                        className="text-green-600 hover:text-green-800 text-sm font-medium"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Students Found</h3>
          <p className="text-gray-500">No students are registered in the system yet.</p>
        </div>
      )}
    </div>
  );

  const renderEnterMarks = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Enter Marks</h2>
      
      {showEnterMarks && selectedStudent ? (
        <div className="max-w-2xl mx-auto">
          {/* Student Info */}
          <div className="bg-blue-50 p-6 rounded-xl mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Student Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium">{selectedStudent.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Roll No</p>
                <p className="font-medium">{selectedStudent.roll_no}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Branch</p>
                <p className="font-medium">{selectedStudent.branch}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Current Semester</p>
                <p className="font-medium">Semester {selectedStudent.current_sem}</p>
              </div>
            </div>
          </div>

          {/* Marks Form */}
          <form onSubmit={(e) => {
            e.preventDefault();
            handleEnterMarks(selectedStudent._id);
          }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  value={marksForm.subject}
                  onChange={(e) => setMarksForm({...marksForm, subject: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Subject</option>
                  {userData.subjects?.map((subject, index) => (
                    <option key={index} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Semester
                </label>
                <select
                  value={marksForm.semester}
                  onChange={(e) => setMarksForm({...marksForm, semester: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Semester</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marks (0-100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={marksForm.marks}
                onChange={(e) => setMarksForm({...marksForm, marks: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter marks"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Remarks (Optional)
              </label>
              <textarea
                value={marksForm.remarks}
                onChange={(e) => setMarksForm({...marksForm, remarks: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="3"
                placeholder="Add any remarks or feedback..."
              />
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Submit Marks
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEnterMarks(false);
                  setSelectedStudent(null);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="text-center py-12">
          <PlusCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Select a Student</h3>
          <p className="text-gray-500 mb-6">Choose a student from the list to enter marks.</p>
          <button
            onClick={() => setActiveTab('students')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            View Students List
          </button>
        </div>
      )}
    </div>
  );

  const renderSubjects = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Subjects</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userData.subjects?.map((subject, index) => (
          <div key={index} className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white rounded-lg">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                Teaching
              </span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{subject}</h3>
            <p className="text-sm text-gray-600 mb-4">
              You're currently teaching this subject to students across various branches.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Students: 45</span>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                View Details →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderChatbot = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="text-center py-12">
        <MessageSquare className="h-16 w-16 text-blue-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Teaching Assistant</h2>
        <p className="text-gray-600 max-w-md mx-auto mb-8">
          Get AI-powered assistance for grading, student performance analysis, and teaching strategies.
        </p>
        <Link
          to="/chat"
          className="inline-flex items-center justify-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105"
        >
          <MessageSquare className="h-5 w-5 mr-2" />
          Start Assistant Session
        </Link>
      </div>
    </div>
  );

  return (
    <div>
      {/* Dashboard Tabs */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'students' && renderStudents()}
        {activeTab === 'enter-marks' && renderEnterMarks()}
        {activeTab === 'subjects' && renderSubjects()}
        {activeTab === 'chatbot' && renderChatbot()}
      </div>
    </div>
  );
};

export default TeacherDashboard;