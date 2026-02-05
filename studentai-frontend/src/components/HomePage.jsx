import React from 'react';
import { 
  Bot, 
  Brain, 
  BarChart3, 
  Shield, 
  Users, 
  MessageSquare, 
  Rocket,
  Award,
  Clock,
  CheckCircle,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from './Footer';
import Header from './Header';

const HomePage = () => {
  const features = [
    {
      icon: <Brain className="h-12 w-12 text-blue-600" />,
      title: "AI-Powered Insights",
      description: "Get personalized learning recommendations based on your academic performance and learning patterns."
    },
    {
      icon: <BarChart3 className="h-12 w-12 text-green-600" />,
      title: "Performance Analytics",
      description: "Track your academic progress with detailed analytics and predictive performance analysis."
    },
    {
      icon: <Shield className="h-12 w-12 text-purple-600" />,
      title: "Secure & Private",
      description: "Your academic data is encrypted and protected with enterprise-grade security protocols."
    },
    {
      icon: <Users className="h-12 w-12 text-orange-600" />,
      title: "Teacher Collaboration",
      description: "Seamless integration between students and teachers for better academic coordination."
    },
    {
      icon: <MessageSquare className="h-12 w-12 text-cyan-600" />,
      title: "24/7 AI Assistant",
      description: "Get instant answers to academic queries with our intelligent chatbot assistant."
    },
    {
      icon: <Award className="h-12 w-12 text-yellow-600" />,
      title: "Personalized Goals",
      description: "Set and achieve academic goals with AI-guided study plans and progress tracking."
    }
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Register & Login",
      description: "Create your account as a student or teacher",
      icon: <Users className="h-8 w-8" />
    },
    {
      step: "02",
      title: "Access Dashboard",
      description: "View your academic data and performance metrics",
      icon: <BarChart3 className="h-8 w-8" />
    },
    {
      step: "03",
      title: "Interact with AI",
      description: "Get personalized assistance and insights",
      icon: <MessageSquare className="h-8 w-8" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <Header />
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-purple-900 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="lg:w-1/2 mb-10 lg:mb-0">
              <div className="inline-flex items-center space-x-2 bg-blue-800/30 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                <Rocket className="h-5 w-5" />
                <span className="text-sm font-medium">Revolutionizing Education with AI</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Intelligent Student
                <span className="text-cyan-400"> Success Platform</span>
              </h1>
              <p className="text-xl text-blue-200 mb-8">
                Empowering students and teachers with AI-driven insights, personalized learning paths, 
                and real-time academic assistance for unparalleled educational success.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                <Link 
                  to="/register"
                  className="inline-flex items-center justify-center bg-cyan-500 hover:bg-cyan-600 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link 
                  to="/login"
                  className="inline-flex items-center justify-center bg-transparent border-2 border-white hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-300"
                >
                  Existing User? Login
                </Link>
              </div>
            </div>
            <div className="lg:w-1/2 flex justify-center">
              <div className="relative">
                <div className="absolute -top-6 -right-6 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl"></div>
                <div className="relative bg-white/10 backdrop-blur-sm p-8 rounded-3xl border border-white/20 shadow-2xl">
                  <Bot className="h-48 w-48 text-cyan-400 mx-auto" />
                  <div className="mt-6 text-center">
                    <h3 className="text-2xl font-bold mb-2">AI Assistant Ready</h3>
                    <p className="text-blue-200">24/7 academic support and guidance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for
              <span className="text-blue-600"> Academic Excellence</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-3xl mx-auto">
              Everything you need to succeed in your academic journey, powered by advanced AI technology
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
              >
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl w-fit group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It
              <span className="text-blue-600"> Works</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Get started in three simple steps and transform your academic experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
                  <div className="absolute -top-4 -left-4 bg-blue-600 text-white text-2xl font-bold w-12 h-12 rounded-full flex items-center justify-center">
                    {step.step}
                  </div>
                  <div className="mb-6 p-4 bg-blue-100 rounded-xl w-fit">
                    {step.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="h-8 w-8 text-blue-400" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Academic Journey?
            </h2>
            <p className="text-blue-100 text-xl mb-8 max-w-2xl mx-auto">
              Join thousands of students and teachers already experiencing the future of education
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link 
                to="/register"
                className="inline-flex items-center justify-center bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <BookOpen className="mr-2 h-5 w-5" />
                Start Free Today
              </Link>
              <Link 
                to="/chat"
                className="inline-flex items-center justify-center bg-transparent border-2 border-white text-white hover:bg-white/10 font-bold px-8 py-4 rounded-lg transition-all duration-300"
              >
                <Bot className="mr-2 h-5 w-5" />
                Try AI Assistant
              </Link>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default HomePage;