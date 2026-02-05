import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, 
  Bot, 
  User, 
  ArrowLeft, 
  Clock, 
  Trash2,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  Sparkles,
  BookOpen,
  Brain,
  TrendingUp,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import api from './api';
import Header from './Header';

const ChatPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [studentData, setStudentData] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [suggestedQuestions, setSuggestedQuestions] = useState([
    "How can I improve my grades in Mathematics?",
    "What study plan should I follow for upcoming exams?",
    "Suggest resources for learning Data Structures",
    "How to calculate my CGPA from current marks?",
    "Tips for time management during exams"
  ]);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Get student ID from localStorage
  const studentId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load student data
        const studentResponse = await api.get(`/get/student-data`);
        setStudentData(studentResponse.data);
        
        // Load chat history
        await loadChatHistory();
      } catch (error) {
        console.error('Error loading chat data:', error);
        if (error.response?.status === 401) {
          navigate('/login');
        }
      } finally {
        setIsLoadingHistory(false);
      }
    };

    if (!studentId) {
      navigate('/login');
    } else {
      loadData();
    }
  }, [navigate, studentId]);

  const loadChatHistory = async () => {
    try {
      // This endpoint needs to be created in backend
      // For now, we'll load from localStorage
      const savedChats = localStorage.getItem(`chat_history_${studentId}`);
      if (savedChats) {
        setChatHistory(JSON.parse(savedChats));
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to chat
    const newUserMessage = {
      id: Date.now(),
      type: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      // Call AI endpoint
      const response = await api.post(`/ask/ai/${studentId}`, {
        question: userMessage
      });

      // Add AI response to chat
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.data.answer,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMessage]);

      // Save to localStorage
      const chatEntry = {
        user_message: userMessage,
        ai_response: response.data.answer,
        timestamp: new Date().toISOString()
      };
      
      const updatedHistory = [...chatHistory, chatEntry];
      setChatHistory(updatedHistory);
      localStorage.setItem(`chat_history_${studentId}`, JSON.stringify(updatedHistory));

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add error message
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: error.response?.data?.detail || 'Failed to get response. Please try again.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestedQuestion = (question) => {
    setInputMessage(question);
    inputRef.current?.focus();
  };

  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem(`chat_history_${studentId}`);
    setChatHistory([]);
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const handleFeedback = (messageId, feedback) => {
    // Implement feedback logic
    console.log(`Feedback ${feedback} for message ${messageId}`);
    // You could send this to your backend
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const renderMessage = (message) => {
    const isUser = message.type === 'user';
    const isError = message.type === 'error';

    return (
      <div
        key={message.id}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 animate-fade-in`}
      >
        <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          {/* Avatar */}
          <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              isUser 
                ? 'bg-gradient-to-br from-blue-500 to-cyan-500' 
                : isError
                ? 'bg-gradient-to-br from-red-500 to-orange-500'
                : 'bg-gradient-to-br from-purple-500 to-pink-500'
            }`}>
              {isUser ? (
                <User className="h-5 w-5 text-white" />
              ) : isError ? (
                <AlertCircle className="h-5 w-5 text-white" />
              ) : (
                <Bot className="h-5 w-5 text-white" />
              )}
            </div>
          </div>

          {/* Message Bubble */}
          <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
            <div className={`rounded-2xl px-5 py-3 ${
              isUser
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-tr-none'
                : isError
                ? 'bg-gradient-to-r from-red-100 to-orange-100 border border-red-200 text-red-800 rounded-tl-none'
                : 'bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 text-gray-900 rounded-tl-none'
            }`}>
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>

            {/* Message Metadata */}
            <div className={`flex items-center mt-2 space-x-4 text-xs ${
              isUser ? 'text-blue-600' : isError ? 'text-red-600' : 'text-gray-500'
            }`}>
              <div className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {formatTime(message.timestamp)}
              </div>
              
              {!isUser && !isError && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleCopyText(message.content)}
                    className="hover:text-gray-700 transition-colors"
                    title="Copy response"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, 'like')}
                    className="hover:text-green-600 transition-colors"
                    title="Helpful"
                  >
                    <ThumbsUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, 'dislike')}
                    className="hover:text-red-600 transition-colors"
                    title="Not helpful"
                  >
                    <ThumbsDown className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStudentStats = () => (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white rounded-xl shadow-sm">
            <Brain className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Academic Profile</h3>
            <p className="text-sm text-gray-600">Personalized AI assistance</p>
          </div>
        </div>
        <Sparkles className="h-5 w-5 text-blue-500" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Branch</span>
          </div>
          <span className="font-semibold text-gray-900">{studentData?.branch}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Semester</span>
          </div>
          <span className="font-semibold text-gray-900">Sem {studentData?.current_sem}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Chats</span>
          </div>
          <span className="font-semibold text-gray-900">{chatHistory.length}</span>
        </div>
      </div>

      <button
        onClick={() => navigate('/dashboard')}
        className="w-full mt-4 flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 text-blue-600 font-medium py-2 px-4 rounded-lg border border-blue-200 transition-colors"
      >
        <span>View Full Dashboard</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );

  const renderSuggestedQuestions = () => (
    <div className="mb-8">
      <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
        <Sparkles className="h-4 w-4 mr-2 text-blue-500" />
        Suggested Questions
      </h3>
      <div className="flex flex-wrap gap-2">
        {suggestedQuestions.map((question, index) => (
          <button
            key={index}
            onClick={() => handleSuggestedQuestion(question)}
            className="bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 border border-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );

  if (isLoadingHistory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Header />
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">Loading AI Assistant...</h2>
            <p className="text-gray-500 mt-2">Preparing personalized academic assistance</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Student Stats & Controls */}
          <div className="lg:w-1/4 space-y-6">
            {/* Back to Dashboard */}
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Dashboard</span>
            </button>

            {/* Student Stats */}
            {renderStudentStats()}

            {/* Chat History */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Recent Chats</h3>
                <button
                  onClick={loadChatHistory}
                  className="text-blue-600 hover:text-blue-800"
                  title="Refresh"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
              
              {chatHistory.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {chatHistory.slice(-5).reverse().map((chat, index) => (
                    <div
                      key={index}
                      className="bg-gray-50 hover:bg-gray-100 p-3 rounded-lg cursor-pointer transition-colors"
                      onClick={() => handleSuggestedQuestion(chat.user_message)}
                    >
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {chat.user_message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(chat.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No chat history yet</p>
                </div>
              )}

              {/* Clear Chat Button */}
              {chatHistory.length > 0 && (
                <button
                  onClick={handleClearChat}
                  className="w-full mt-4 flex items-center justify-center space-x-2 text-red-600 hover:text-red-800 font-medium py-2 px-4 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Clear All Chats</span>
                </button>
              )}
            </div>

            {/* AI Assistant Info */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
              <div className="flex items-center space-x-3 mb-3">
                <Bot className="h-8 w-8 text-purple-600" />
                <div>
                  <h4 className="font-bold text-gray-900">AI Assistant</h4>
                  <p className="text-xs text-gray-600">Powered by Groq AI</p>
                </div>
              </div>
              <p className="text-sm text-gray-700">
                Your personalized academic assistant. Ask about grades, study tips, career advice, and more based on your academic profile.
              </p>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:w-3/4 flex flex-col">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white rounded-t-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Bot className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">AI Academic Assistant</h1>
                    <p className="text-blue-200">
                      Hello {userName}! I'm here to help with your academic journey.
                    </p>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg">
                    <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm">AI Assistant Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Container */}
            <div className="flex-1 bg-white rounded-b-2xl shadow-xl overflow-hidden flex flex-col">
              {/* Messages Container */}
              <div
                ref={chatContainerRef}
                className="flex-1 p-6 overflow-y-auto"
                style={{ maxHeight: 'calc(100vh - 300px)' }}
              >
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-12">
                    <div className="relative mb-6">
                      <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                        <Bot className="h-12 w-12 text-blue-600" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-10 h-10 bg-gradient-to-r from-green-400 to-cyan-400 rounded-full flex items-center justify-center">
                        <Sparkles className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">
                      How can I assist you today?
                    </h2>
                    <p className="text-gray-600 text-center max-w-md mb-8">
                      I'm your personalized AI academic assistant. Ask me about your grades, study tips, career advice, or anything related to your academics.
                    </p>
                    {renderSuggestedQuestions()}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {messages.map(renderMessage)}
                    {isLoading && (
                      <div className="flex justify-start mb-6">
                        <div className="flex max-w-[85%]">
                          <div className="mr-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                              <Bot className="h-5 w-5 text-white" />
                            </div>
                          </div>
                          <div className="bg-gray-50 border border-gray-200 rounded-2xl rounded-tl-none px-5 py-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-100"></div>
                              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-200"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                <form onSubmit={handleSendMessage} className="space-y-4">
                  {messages.length > 0 && renderSuggestedQuestions()}
                  
                  <div className="flex items-end space-x-3">
                    <div className="flex-1">
                      <textarea
                        ref={inputRef}
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Type your academic question here..."
                        className="w-full px-5 py-4 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                        rows="2"
                        disabled={isLoading}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(e);
                          }
                        }}
                      />
                      <div className="flex items-center justify-between mt-2">
                        <div className="text-xs text-gray-500">
                          Press Enter to send, Shift+Enter for new line
                        </div>
                        <div className="text-xs text-gray-500">
                          {inputMessage.length}/1000 characters
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading || !inputMessage.trim()}
                      className={`p-4 rounded-2xl ${
                        isLoading || !inputMessage.trim()
                          ? 'bg-gray-300 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 transform hover:scale-105'
                      } transition-all duration-300`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-6 w-6 text-white animate-spin" />
                      ) : (
                        <Send className="h-6 w-6 text-white" />
                      )}
                    </button>
                  </div>
                </form>

                {/* Disclaimer */}
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">
                    AI responses may not always be accurate. Always verify important academic information with your teachers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;