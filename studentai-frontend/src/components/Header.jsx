import React, { useState } from 'react';
import { Menu, X, Bot, LogIn, UserPlus, GraduationCap, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-blue-900 to-purple-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Bot className="h-10 w-10 text-cyan-400" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">AI Student Assistant</h1>
              <p className="text-sm text-blue-200">Empowering Education with AI</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className="flex items-center space-x-1 hover:text-cyan-300 transition-colors"
            >
              <GraduationCap className="h-5 w-5" />
              <span>Home</span>
            </Link>
            <Link 
              to="/register" 
              className="flex items-center space-x-1 hover:text-cyan-300 transition-colors"
            >
              <UserPlus className="h-5 w-5" />
              <span>Register</span>
            </Link>
            <Link 
              to="/login" 
              className="flex items-center space-x-1 hover:text-cyan-300 transition-colors"
            >
              <LogIn className="h-5 w-5" />
              <span>Login</span>
            </Link>
            <Link 
              to="/chat" 
              className="flex items-center space-x-1 bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg transition-colors"
            >
              <Bot className="h-5 w-5" />
              <span>Chat Assistant</span>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-blue-800 pt-4">
            <div className="flex flex-col space-y-4">
              <Link 
                to="/" 
                className="flex items-center space-x-2 py-2 hover:text-cyan-300 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <GraduationCap className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link 
                to="/register" 
                className="flex items-center space-x-2 py-2 hover:text-cyan-300 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <UserPlus className="h-5 w-5" />
                <span>Register</span>
              </Link>
              <Link 
                to="/login" 
                className="flex items-center space-x-2 py-2 hover:text-cyan-300 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <LogIn className="h-5 w-5" />
                <span>Login</span>
              </Link>
              <Link 
                to="/chat" 
                className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                <Bot className="h-5 w-5" />
                <span>Chat Assistant</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;