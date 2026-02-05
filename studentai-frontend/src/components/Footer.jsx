import React from 'react';
import { 
  Bot, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Instagram, 
  Mail, 
  Phone, 
  MapPin, 
  Heart,
  BookOpen,
  Shield,
  Globe
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Register', path: '/register' },
    { name: 'Login', path: '/login' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Chat Assistant', path: '/chat' },
  ];

  const resources = [
    { name: 'Documentation', path: '/docs' },
    { name: 'Tutorials', path: '/tutorials' },
    { name: 'API Reference', path: '/api' },
    { name: 'Blog', path: '/blog' },
    { name: 'Support', path: '/support' },
  ];

  const legal = [
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'Cookie Policy', path: '/cookies' },
    { name: 'Data Protection', path: '/data-protection' },
  ];

  const socialLinks = [
    { icon: <Facebook className="h-5 w-5" />, url: '#', label: 'Facebook' },
    { icon: <Twitter className="h-5 w-5" />, url: '#', label: 'Twitter' },
    { icon: <Linkedin className="h-5 w-5" />, url: '#', label: 'LinkedIn' },
    { icon: <Instagram className="h-5 w-5" />, url: '#', label: 'Instagram' },
  ];

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center space-x-3 mb-6">
              <Bot className="h-10 w-10 text-cyan-400" />
              <div>
                <h2 className="text-2xl font-bold">AI Student Assistant</h2>
                <p className="text-gray-400 text-sm">Intelligent Academic Platform</p>
              </div>
            </Link>
            <p className="text-gray-400 mb-6">
              Empowering students and teachers with AI-driven insights for academic excellence 
              and personalized learning experiences.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  aria-label={social.label}
                  className="bg-gray-800 hover:bg-cyan-600 p-3 rounded-full transition-colors duration-300"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-6 flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-cyan-400" />
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-cyan-400 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-bold mb-6 flex items-center">
              <Globe className="h-5 w-5 mr-2 text-cyan-400" />
              Resources
            </h3>
            <ul className="space-y-3">
              {resources.map((resource, index) => (
                <li key={index}>
                  <Link 
                    to={resource.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-cyan-400 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {resource.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h3 className="text-lg font-bold mb-6 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-cyan-400" />
              Contact & Legal
            </h3>
            <ul className="space-y-3 mb-6">
              {legal.map((item, index) => (
                <li key={index}>
                  <Link 
                    to={item.path}
                    className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-cyan-400 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-cyan-400" />
                <span className="text-gray-400">support@aistudentassistant.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-cyan-400" />
                <span className="text-gray-400">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-cyan-400" />
                <span className="text-gray-400">San Francisco, CA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 my-8"></div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-400 text-sm mb-4 md:mb-0">
            © {new Date().getFullYear()} AI Student Assistant. All rights reserved.
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center text-gray-400 text-sm">
              <span>Made with</span>
              <Heart className="h-4 w-4 mx-1 text-red-500 fill-current" />
              <span>for education</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-400 text-sm">v2.1.0</span>
              <div className="flex items-center bg-green-900/30 text-green-400 px-3 py-1 rounded-full text-xs">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                System Operational
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;