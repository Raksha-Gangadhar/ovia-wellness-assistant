import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Check if we're on a page that should show logged-in navbar
  const isDashboardRoute = location.pathname.startsWith('/dashboard') || 
                          location.pathname.startsWith('/period-tracker') ||
                          location.pathname.startsWith('/wellness-tracker') ||
                          location.pathname.startsWith('/pcos-predict') ||
                          location.pathname.startsWith('/thyroid-predict');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsAuthenticated(authService.isAuthenticated());
    setUser(authService.getCurrentUser());
  }, [location]);

  const scrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    navigate('/');
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          ovia
        </Link>

        <div className="navbar-menu">
          {isDashboardRoute && isAuthenticated ? (
            // Show this ONLY on dashboard/tracker pages
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <button onClick={() => navigate('/period-tracker')} className="nav-link">
                Track Period
              </button>
              <button onClick={() => navigate('/wellness-tracker')} className="nav-link">
                Wellness
              </button>
            </>
          ) : (
            // Show this on home page (even if logged in)
            <>
              <button onClick={() => scrollToSection('approach')} className="nav-link">
                Our Approach
              </button>
              <button onClick={() => scrollToSection('services')} className="nav-link">
                Services
              </button>
              <button onClick={() => scrollToSection('contact')} className="nav-link">
                Contact Us
              </button>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="profile-dropdown">
              <button 
                className="btn-profile"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <FaUser />
                <span>{user?.name}</span>
              </button>
              {showDropdown && (
                <div className="dropdown-menu">
                  <button onClick={() => navigate('/dashboard')} className="dropdown-item">
                    <FaUser /> Dashboard
                  </button>
                  <button onClick={handleLogout} className="dropdown-item logout">
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button 
              className="btn-login"
              onClick={() => navigate('/login')}
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
