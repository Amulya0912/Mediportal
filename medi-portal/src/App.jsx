import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import History from './pages/History';
import Landing from './pages/Landing';
import AuthModal from './components/AuthModal';
// HIGHLIGHT: Import your new MedVLM component
import MedVLMDashboard from './components/MedVLMDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // --- State for User & Theme ---
  const [currentUser, setCurrentUser] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Auth Modal State
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'signin' });

  // --- Handlers ---

  // 1. Capture user data on Sign Up
  const handleRegister = (userData) => {
    console.log("User Registered:", userData);
    setCurrentUser(userData);
  };

  // 2. Login
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setAuthModal({ ...authModal, isOpen: false });
  };

  // 3. Logout (Clear auth state)
  const handleLogout = () => {
    setIsAuthenticated(false);
    // Optional: setCurrentUser(null); if you want to clear name on logout
  };

  // 4. Toggle Theme
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Helper to open/close modal
  const openAuthModal = (mode) => setAuthModal({ isOpen: true, mode });
  const closeAuthModal = () => setAuthModal({ ...authModal, isOpen: false });

  // Determine global classes for Dark Mode
  const appClass = isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';

  return (
    <Router>
      <div className={`min-h-screen transition-colors duration-300 ${appClass}`}>

        {/* Global Auth Modal */}
        <AuthModal
          isOpen={authModal.isOpen}
          onClose={closeAuthModal}
          initialMode={authModal.mode}
          onLogin={handleLoginSuccess}
          onRegister={handleRegister}
        />

        {isAuthenticated ? (
          // --- Logged In Layout ---
          <Layout
            onLogout={handleLogout}
            isAuthenticated={true}
            user={currentUser}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              {/* HIGHLIGHT: Added the MedVLM Route here */}
              <Route path="/medvlm" element={<MedVLMDashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/history" element={<History />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Layout>
        ) : (
          // --- Guest Layout ---
          <Layout
            onOpenAuth={openAuthModal}
            isAuthenticated={false}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          >
            <Routes>
              <Route path="*" element={<Landing onOpenAuth={openAuthModal} />} />
            </Routes>
          </Layout>
        )}
      </div>
    </Router>
  );
}

export default App;



// import React from 'react';
// import MedVLMDashboard from './components/MedVLMDashboard'; // Adjust path

// function App() {
//   return (
//     <div className="App">
//       <MedVLMDashboard />
//     </div>
//   );
// }

// export default App;