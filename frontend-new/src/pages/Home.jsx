import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaEnvelope, FaPhone, FaCalendarAlt, FaMicroscope, FaHeartbeat, FaDumbbell } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-wrapper">
          <div className="hero-text">
            <h1 className="hero-title">
              Embark on your wellness journey with personalized care
            </h1>
            <p className="hero-subtitle">
              Welcome to Ovia, your gateway to improved health and well-being. 
              We're here to help you track, predict, and optimize your health journey.
            </p>
            <div className="hero-buttons">
              <button 
                className="btn-primary"
                onClick={() => navigate('/login')}
              >
                Start Your Journey
                <FaArrowRight className="btn-icon" />
              </button>
            </div>
          </div>
          
          <div className="hero-image">
            <img 
              src="/images/Homepage_image.png" 
              alt="Wellness meditation" 
              className="hero-img" 
            />
          </div>
        </div>
      </section>

      {/* Our Approach Section */}
      <section className="approach-section" id="approach">
        <div className="approach-container">
          <div className="section-header">
            <p className="section-label">OUR APPROACH</p>
            <h2 className="section-title">
              Science and care for women's wellness
            </h2>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-image-container">
                <img 
                  src="/images/Holistic_tracking.jpg" 
                  alt="Holistic Tracking" 
                  className="feature-img" 
                />
              </div>
              <h3 className="feature-title">Holistic Tracking</h3>
              <p className="feature-description">
                Our comprehensive approach tracks your menstrual cycle, wellness metrics, 
                and health patterns for a complete picture of your health.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-image-container">
                <img 
                  src="/images/unlock_potential.jpg" 
                  alt="Unlock Your Potential" 
                  className="feature-img" 
                />
              </div>
              <h3 className="feature-title">Unlock Your Potential</h3>
              <p className="feature-description">
                Discover insights about your health with AI-powered predictions 
                for PCOS, thyroid, and personalized wellness recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section" id="services">
        <div className="services-container">
          <h2 className="services-title">Our Services</h2>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">
                <FaCalendarAlt />
              </div>
              <h3>Period Tracker</h3>
              <p>Track your menstrual cycles and predict your next period with accuracy using our intelligent tracking system.</p>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaMicroscope />
              </div>
              <h3>PCOS Prediction</h3>
              <p>AI-powered risk analysis for Polycystic Ovary Syndrome with early detection and personalized insights.</p>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaHeartbeat />
              </div>
              <h3>Thyroid Analysis</h3>
              <p>Monitor and predict thyroid health patterns with comprehensive symptom tracking and analysis.</p>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaDumbbell />
              </div>
              <h3>Wellness Tracker</h3>
              <p>Personalized wellness tips, diet plans, and exercise recommendations based on your menstrual phase.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
<footer className="footer-section" id="contact">
  <div className="footer-container">
    <div className="footer-content">
      <div className="footer-contact">
        <h3>Contact Us</h3>
        <div className="contact-item">
          <FaEnvelope className="contact-icon-small" />
          <a href="mailto:support@ovia.com">support@ovia.com</a>
        </div>
        <div className="contact-item">
          <FaPhone className="contact-icon-small" />
          <a href="tel:+919876543210">+91 9876543210</a>
        </div>
      </div>

      <div className="footer-about-section">
        <h3>About Us</h3>
        <p>
          We are a team of final year students passionate about women's health and technology. 
          Our mission is to make health tracking accessible and intelligent for every woman.
        </p>
      </div>
    </div>

    <div className="footer-bottom">
      <p>&copy; 2025 Ovia. All rights reserved. Built with ❤️ by final year students.</p>
    </div>
  </div>
</footer>

    </div>
  );
};

export default Home;
