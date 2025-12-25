import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import PeriodTracker from './pages/PeriodTracker';
import PCOSPredict from './pages/PCOSPredict';
import ThyroidPredict from './pages/ThyroidPredict';
import WellnessTracker from './pages/WellnessTracker';

function AppContent() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/login' || location.pathname === '/signup';
  const showChatbot = location.pathname !== '/login' && location.pathname !== '/signup';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/period-tracker" element={<PeriodTracker />} />
        <Route path="/pcos-predict" element={<PCOSPredict />} />
        <Route path="/thyroid-predict" element={<ThyroidPredict />} />
        <Route path="/wellness" element={<WellnessTracker />} />
      </Routes>
      {showChatbot && <Chatbot />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
