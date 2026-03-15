import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import LandingPage from './LandingPage';
import AboutPage from './AboutPage';
import LoginPage from './LoginPage';
import Dashboard from './Dashboard';
import AdminDashboard from './AdminDashboard'; // <--- 1. Import Here
// ... imports
import ContactPage from './ContactPage'; // Import the new file
import TestPage from './TestPage';
import SupervisorDashboard from './SupervisorDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        
        {/* ADD THIS LINE */}
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/supervisor" element={<SupervisorDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;