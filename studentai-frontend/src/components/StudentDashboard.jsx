import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3, 
  BookOpen, 
  Clock, 
  TrendingUp, 
  Award, 
  FileText,
  MessageSquare,
  ChevronRight,
  Calendar,
  GraduationCap,
  Target,
  BookMarked
} from 'lucide-react';
import api from './api';

const StudentDashboard = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [marksData, setMarksData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSubjects: 0,
    averageMarks: 0,
    highestMark: 0,
    lowestMark: 0
  });

  useEffect(() => {
    const fetchMarksData = async () => {
      try {
        const response = await api.get(`/get/marks/${userData._id}`);
        setMarksData(response.data);
        
        // Calculate stats
        if (response.data.all_marks) {
          const marks = response.data.all_marks;
          setStats({
            totalSubjects: marks.length,
            averageMarks: Math.round(marks.reduce((sum, m) => sum + m.marks, 0) / marks.length),
            highestMark: Math.max(...marks.map(m => m.marks)),
            lowestMark: Math.min(...marks.map(m => m.marks))
          });
        }
      } catch (error) {
        console.error('Error fetching marks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMarksData();
  }, [userData._id]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'marks', label: 'My Marks', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'history', label: 'Academic History', icon: <Clock className="h-5 w-5" /> },
    { id: 'chatbot', label: 'AI Assistant', icon: <MessageSquare className="h-5 w-5" /> },
  ];

  const getCurrentSemesterMarks = () => {
    if (!marksData?.all_marks) return [];
    return marksData.all_marks.filter(mark => 
      mark.semester === userData.current_sem
    );
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Current CGPA</p>
              <p className="text-3xl font-bold mt-2">
                {userData.overall_cgpa?.toFixed(2) || 'N/A'}
              </p>
            </div>
            <Award className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            Based on all completed semesters
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Current Semester</p>
              <p className="text-3xl font-bold mt-2">Sem {userData.current_sem}</p>
            </div>
            <Calendar className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            {userData.branch}
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Subjects</p>
              <p className="text-3xl font-bold mt-2">{stats.totalSubjects}</p>
            </div>
            <BookMarked className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            Across all semesters
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Average Marks</p>
              <p className="text-3xl font-bold mt-2">{stats.averageMarks}%</p>
            </div>
            <TrendingUp className="h-10 w-10 opacity-80" />
          </div>
          <div className="mt-4 text-sm opacity-90">
            Overall performance
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <Target className="h-5 w-5 mr-2 text-blue-600" />
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/chat"
            className="bg-blue-50 hover:bg-blue-100 p-4 rounded-xl border border-blue-200 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">AI Assistant</p>
                  <p className="text-sm text-gray-600">Get academic help</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600" />
            </div>
          </Link>

          <button
            onClick={() => setActiveTab('marks')}
            className="bg-purple-50 hover:bg-purple-100 p-4 rounded-xl border border-purple-200 transition-all group text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BookOpen className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">View Marks</p>
                  <p className="text-sm text-gray-600">Check your scores</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className="bg-green-50 hover:bg-green-100 p-4 rounded-xl border border-green-200 transition-all group text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Clock className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Academic History</p>
                  <p className="text-sm text-gray-600">Past performance</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-green-600" />
            </div>
          </button>
        </div>
      </div>

      {/* Current Semester Marks */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <GraduationCap className="h-5 w-5 mr-2 text-blue-600" />
          Current Semester (Semester {userData.current_sem})
        </h3>
        {getCurrentSemesterMarks().length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Subject</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Marks</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Grade</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentSemesterMarks().map((mark, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{mark.subject}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${mark.marks}%` }}
                          ></div>
                        </div>
                        <span className="ml-3 text-sm font-semibold">{mark.marks}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        mark.marks >= 90 ? 'bg-green-100 text-green-800' :
                        mark.marks >= 75 ? 'bg-blue-100 text-blue-800' :
                        mark.marks >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {mark.marks >= 90 ? 'A+' :
                         mark.marks >= 75 ? 'A' :
                         mark.marks >= 60 ? 'B' : 'C'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{mark.remarks || 'No remarks'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No marks available for current semester</p>
            <p className="text-sm text-gray-400 mt-1">Marks will appear here once entered by your teacher</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderMarks = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Marks</h2>
      
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading marks data...</p>
        </div>
      ) : marksData?.all_marks?.length > 0 ? (
        <div className="space-y-6">
          {/* Semester Filter */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              All Semesters
            </button>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
              <button
                key={sem}
                className={`px-4 py-2 rounded-lg font-medium ${
                  sem === userData.current_sem
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Semester {sem}
              </button>
            ))}
          </div>

          {/* Marks Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Semester</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Subject</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Marks</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Grade</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Entered By</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {marksData.all_marks.map((mark, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        Sem {mark.semester}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{mark.subject}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              mark.marks >= 75 ? 'bg-green-500' :
                              mark.marks >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${mark.marks}%` }}
                          ></div>
                        </div>
                        <span className="ml-3 text-sm font-semibold">{mark.marks}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        mark.marks >= 90 ? 'bg-green-100 text-green-800' :
                        mark.marks >= 75 ? 'bg-blue-100 text-blue-800' :
                        mark.marks >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {mark.marks >= 90 ? 'A+' :
                         mark.marks >= 75 ? 'A' :
                         mark.marks >= 60 ? 'B' : 'C'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{mark.entered_by || 'System'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(mark.entered_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-sm text-gray-600">Highest Mark</p>
              <p className="text-2xl font-bold text-gray-900">{stats.highestMark}%</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-sm text-gray-600">Lowest Mark</p>
              <p className="text-2xl font-bold text-gray-900">{stats.lowestMark}%</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-sm text-gray-600">Average</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageMarks}%</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Marks Available</h3>
          <p className="text-gray-500">Your marks will appear here once entered by your teacher.</p>
        </div>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Academic History</h2>
      
      {userData.student_cgpa?.length > 0 ? (
        <div className="space-y-8">
          {/* CGPA History */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">CGPA Progression</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {userData.student_cgpa.map((cgpaData, index) => (
                <div key={index} className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Semester {cgpaData.semester}</p>
                    <p className="text-3xl font-bold text-blue-700">{cgpaData.cgpa}</p>
                    <p className="text-sm text-gray-500 mt-2">CGPA</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Overall Performance */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Performance</h3>
            <div className="bg-gray-50 p-6 rounded-xl">
              <div className="flex items-center justify-center">
                <div className="relative">
                  <div className="w-48 h-48 rounded-full border-8 border-gray-200 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-4xl font-bold text-gray-900">
                        {userData.overall_cgpa?.toFixed(2) || 'N/A'}
                      </p>
                      <p className="text-gray-600">Overall CGPA</p>
                    </div>
                  </div>
                  <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-8 border-transparent border-t-blue-500 border-r-green-500 border-b-yellow-500 border-l-purple-500 animate-spin-slow"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Academic History</h3>
          <p className="text-gray-500">Your academic history will be available after completing semesters.</p>
        </div>
      )}
    </div>
  );

  const renderChatbot = () => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="text-center py-12">
        <MessageSquare className="h-16 w-16 text-blue-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Assistant</h2>
        <p className="text-gray-600 max-w-md mx-auto mb-8">
          Get personalized academic assistance based on your marks, CGPA, and learning patterns.
        </p>
        <Link
          to="/chat"
          className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105"
        >
          <MessageSquare className="h-5 w-5 mr-2" />
          Start Conversation
        </Link>
      </div>
    </div>
  );

  return (
    <div>
      {/* Dashboard Tabs */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl inline-flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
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
        {activeTab === 'marks' && renderMarks()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'chatbot' && renderChatbot()}
      </div>
    </div>
  );
};

export default StudentDashboard;