import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Features from './components/Features';
import TargetAudience from './components/TargetAudience';
import Footer from './components/Footer';
import AuthView from './components/AuthView';
import CareerPathLogin from './components/CareerPathLogin';
import Registration from './components/Registration';
import StudentDashboard from './components/StudentDashboard';
import ProfessionalDashboard from './components/ProfessionalDashboard';
import IntroVideo from './components/IntroVideo';
import PageTransition from './components/PageTransition';

function App() {
  const [currentView, setCurrentView] = useState('intro'); // intro, landing, auth, register, dashboard
  const role = localStorage.getItem('nexusai.role');
  const [theme, setTheme] = useState(() => localStorage.getItem('nexusai.theme') || 'dark');

  useEffect(() => {
    localStorage.setItem('nexusai.theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-light');
    root.classList.add(theme === 'light' ? 'theme-light' : 'theme-dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    localStorage.removeItem('nexusai.role');
    localStorage.removeItem('nexusai.userId');
    localStorage.removeItem('nexusai.fullName');
    localStorage.removeItem('nexusai.email');
    localStorage.removeItem('nexusai.matches');
    setCurrentView('landing');
  };

  // Navigation handlers
  const [initialAuthMode, setInitialAuthMode] = useState('signin'); // 'signin' or 'signup'

  const navigateToAuth = (mode = 'signin') => {
    setInitialAuthMode(mode);
    setCurrentView('auth');
  };
  const navigateToRegister = () => setCurrentView('register');
  const navigateToUpload = () => setCurrentView('dashboard');
  const navigateToDashboard = () => setCurrentView('dashboard');
  const navigateToHome = () => setCurrentView('landing');

  return (
    <div className="min-h-screen app-shell font-sans">
      {/* Navbar - visible on landing page */}
      {currentView === 'landing' && (
        <Navbar
          onSignIn={() => navigateToAuth('signin')}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {/* Intro Video */}
      <AnimatePresence mode="wait">
        {currentView === 'intro' && (
          <PageTransition key="intro" mode="fade">
            <IntroVideo onComplete={navigateToHome} />
          </PageTransition>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="relative">
        <AnimatePresence mode="wait">
          {currentView === 'landing' && (
            <PageTransition key="landing" mode="slideUp">
              <>
                <Hero onGetStarted={navigateToRegister} />
                <div id="how-it-works">
                  <HowItWorks onGetStarted={navigateToRegister} />
                </div>
                <div id="features">
                  <Features onGetStarted={navigateToRegister} />
                </div>
                <div id="about">
                  <TargetAudience />
                </div>
                <Footer onGetStarted={navigateToRegister} />
              </>
            </PageTransition>
          )}

          {currentView === 'auth' && (
            <PageTransition key="auth" mode="scale">
              <>
                <div className="absolute top-6 left-6 z-50">
                  <button onClick={navigateToHome} className="text-white hover:text-white/80 transition-colors text-sm font-medium bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
                    Back to Home
                  </button>
                </div>
                <CareerPathLogin
                  onComplete={navigateToUpload}
                  onSwitchToRegister={navigateToRegister}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              </>
            </PageTransition>
          )}

          {currentView === 'register' && (
            <PageTransition key="register" mode="scale">
              <>
                <div className="absolute top-6 left-6 z-50">
                  <button onClick={navigateToHome} className="text-white hover:text-white/80 transition-colors text-sm font-medium bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
                    Back to Home
                  </button>
                </div>
                <Registration
                  onComplete={navigateToUpload}
                  onSwitchToLogin={() => navigateToAuth('signin')}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              </>
            </PageTransition>
          )}

          {currentView === 'dashboard' && (
            <PageTransition key="dashboard" mode="slideUp">
              {role === 'student' ? (
                <StudentDashboard onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme} />
              ) : (
                <ProfessionalDashboard onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme} />
              )}
            </PageTransition>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
