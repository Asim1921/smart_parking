import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Car, 
  Clock, 
  Shield, 
  Smartphone, 
  MapPin, 
  CheckCircle,
  ArrowRight,
  Play
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: <Car className="h-8 w-8" />,
      title: 'Real-time Availability',
      description: 'See parking slot availability in real-time with live updates'
    },
    {
      icon: <Clock className="h-8 w-8" />,
      title: 'Advance Booking',
      description: 'Book your parking slot up to 7 days in advance'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Secure & Reliable',
      description: 'Advanced security with JWT authentication and data encryption'
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: 'Mobile Friendly',
      description: 'Responsive design that works perfectly on all devices'
    },
    {
      icon: <MapPin className="h-8 w-8" />,
      title: 'Zone Management',
      description: 'Organized parking zones with different slot types'
    },
    {
      icon: <CheckCircle className="h-8 w-8" />,
      title: 'Easy Cancellation',
      description: 'Flexible cancellation policy with transparent fee structure'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Register & Login',
      description: 'Create your account and verify your vehicle registration'
    },
    {
      number: '02',
      title: 'Find Available Slots',
      description: 'Browse real-time parking availability by zone and type'
    },
    {
      number: '03',
      title: 'Book Your Slot',
      description: 'Select your preferred slot and time, then confirm booking'
    },
    {
      number: '04',
      title: 'Park & Enjoy',
      description: 'Arrive at your reserved slot and enjoy hassle-free parking'
    }
  ];

  return (
    <div className="min-h-screen bg-custom-dark">
      {/* Header */}
      <header className="bg-custom-darkGray/50 backdrop-blur-sm border-b border-custom-darkGray/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan to-teal rounded-lg flex items-center justify-center">
                <span className="text-custom-dark font-bold text-sm">SP</span>
              </div>
              <span className="text-xl font-bold gradient-text">Smart Parking</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-lightGray hover:text-cyan transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-lightGray mb-6">
              Smart Parking
              <span className="block gradient-text">Made Simple</span>
            </h1>
            <p className="text-xl text-lightGray/70 mb-8 max-w-3xl mx-auto">
              Experience the future of parking with our IoT-powered smart parking system. 
              Real-time availability, advance booking, and seamless management.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn-primary btn-lg inline-flex items-center"
              >
                Start Parking Smart
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <button className="btn-outline btn-lg inline-flex items-center">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-custom-darkGray/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-lightGray mb-4">
              Why Choose Smart Parking?
            </h2>
            <p className="text-lg text-lightGray/70 max-w-2xl mx-auto">
              Our advanced features make parking management effortless and efficient
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card hover:bg-custom-darkGray/70 transition-all duration-300 group"
              >
                <div className="text-cyan mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-lightGray mb-3">
                  {feature.title}
                </h3>
                <p className="text-lightGray/70">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-lightGray mb-4">
              How It Works
            </h2>
            <p className="text-lg text-lightGray/70 max-w-2xl mx-auto">
              Get started with our smart parking system in just 4 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan to-teal rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-custom-dark font-bold text-lg">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-lightGray mb-3">
                  {step.title}
                </h3>
                <p className="text-lightGray/70">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyan/10 to-teal/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-lightGray mb-6">
            Ready to Park Smart?
          </h2>
          <p className="text-lg text-lightGray/70 mb-8">
            Join thousands of users who have already made the switch to smart parking
          </p>
          <Link
            to="/register"
            className="btn-primary btn-lg inline-flex items-center"
          >
            Get Started Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-custom-darkGray/50 border-t border-custom-darkGray/50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan to-teal rounded-lg flex items-center justify-center">
                <span className="text-custom-dark font-bold text-sm">SP</span>
              </div>
              <span className="text-xl font-bold gradient-text">Smart Parking</span>
            </div>
            <p className="text-lightGray/70 mb-4">
              Revolutionizing parking management with IoT technology
            </p>
            <p className="text-lightGray/50 text-sm">
              © 2024 Smart Parking System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
