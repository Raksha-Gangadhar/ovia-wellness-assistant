import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import api from '../services/api';
import { FaCalendarAlt, FaMicroscope, FaHeartbeat, FaDumbbell } from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [hasTrackedData, setHasTrackedData] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    // Get user data
    const userData = authService.getCurrentUser();
    setUser(userData);

    // Fetch dashboard data from backend
    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      // Fetch period data and prediction
      const [historyRes, predictionRes, phaseRes] = await Promise.all([
        api.get('/api/period/history'),
        api.get('/api/period/predict'),
        api.get('/api/period/current-phase')
      ]);
      
      const hasData = historyRes.data.entries && historyRes.data.entries.length > 0;
      
      setDashboardData({
        has_tracked_data: hasData,
        current_phase: phaseRes.data.phase,
        phase_description: phaseRes.data.description,
        stats: {
          avg_cycle_length: historyRes.data.statistics?.average_cycle_length || 0,
          cycles_tracked: historyRes.data.statistics?.tracked_cycles || 0,
          predictions_made: hasData ? 1 : 0,
          wellness_score: 85
        },
        next_period_date: predictionRes.data.next_period_date
      });
      
      setHasTrackedData(hasData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setHasTrackedData(false);
      setLoading(false);
    }
  };

  if (!user || loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <section className="dashboard-welcome">
        <div className="welcome-content">
          <h1>Welcome back, {user.name}! 👋</h1>
          <p>Track your wellness journey and stay informed about your health</p>
        </div>
      </section>

     {/* Conditional Cycle Phase Card */}
{hasTrackedData && dashboardData ? (
  // Show this if user HAS tracked data
  <section className="cycle-phase-section">
    <div className="cycle-phase-card">
      <div className="phase-header">
        <h2>Current Cycle Phase</h2>
        <span className="phase-badge">{dashboardData.current_phase}</span>
      </div>
      <div className="phase-details">
        <div className="phase-visual">
          <div className="cycle-circle">
            <div className="cycle-progress"></div>
          </div>
        </div>
        <div className="phase-info">
          <p className="phase-description">
            {dashboardData.phase_description}
          </p>
          
          {/* Next Period Prediction */}
          {dashboardData.next_period_date && (
            <div className="next-period-info">
              <div className="next-period-label">
                <span className="period-icon">🔮</span>
                <strong>Next Period Expected:</strong>
              </div>
              <p className="next-period-date">
                {new Date(dashboardData.next_period_date + 'T00:00:00').toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          )}
          
          <button className="btn-track-period" onClick={() => navigate('/period-tracker')}>
            Track Your Period
          </button>
        </div>
      </div>
    </div>
  </section>
) : (
  // Show this for NEW users (no tracking data yet)
  <section className="cycle-phase-section">
    <div className="cycle-phase-card empty-state">
      <div className="empty-state-content">
        <div className="empty-icon">📅</div>
        <h2>Start Your Wellness Journey</h2>
        <p>Begin tracking your menstrual cycle to unlock personalized insights and predictions</p>
        <button className="btn-start-tracking" onClick={() => navigate('/period-tracker')}>
          Start Tracking Now
        </button>
      </div>
    </div>
  </section>
)}
 

      {/* Tools Grid */}
      <section className="tools-section">
        <h2 className="section-title">Your Wellness Tools</h2>
        <div className="tools-grid">
          <div className="tool-card" onClick={() => navigate('/period-tracker')}>
            <div className="tool-icon">
              <FaCalendarAlt />
            </div>
            <h3>Period Tracker</h3>
            <p>Track your menstrual cycle and predict your next period</p>
            <button className="tool-btn">Open Tracker</button>
          </div>

          <div className="tool-card" onClick={() => navigate('/pcos-predict')}>
            <div className="tool-icon">
              <FaMicroscope />
            </div>
            <h3>PCOS Prediction</h3>
            <p>AI-powered PCOS risk analysis and early detection</p>
            <button className="tool-btn">Check Now</button>
          </div>

          <div className="tool-card" onClick={() => navigate('/thyroid-predict')}>
            <div className="tool-icon">
              <FaHeartbeat />
            </div>
            <h3>Thyroid Analysis</h3>
            <p>Monitor your thyroid health with intelligent tracking</p>
            <button className="tool-btn">Analyze</button>
          </div>

          <div className="tool-card" onClick={() => navigate('/wellness')}>
            <div className="tool-icon">
              <FaDumbbell />
            </div>
            <h3>Wellness Tracker</h3>
            <p>Personalized diet plans and wellness recommendations</p>
            <button className="tool-btn">View Plans</button>
          </div>
        </div>
      </section>

      {/* Conditional Stats Section */}
      {hasTrackedData && dashboardData ? (
        <section className="stats-section">
          <h2 className="section-title">Your Health Overview</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{dashboardData.stats.avg_cycle_length || 0}</h3>
              <p>Average Cycle Length</p>
            </div>
            <div className="stat-card">
              <h3>{dashboardData.stats.cycles_tracked || 0}</h3>
              <p>Cycles Tracked</p>
            </div>
            <div className="stat-card">
              <h3>{dashboardData.stats.predictions_made || 0}</h3>
              <p>Predictions Made</p>
            </div>
            <div className="stat-card">
              <h3>{dashboardData.stats.wellness_score || 0}%</h3>
              <p>Wellness Score</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="stats-section">
          <h2 className="section-title">Your Health Overview</h2>
          <div className="empty-stats">
            <p className="empty-stats-text">
              📊 Start tracking to see your personalized health statistics and insights
            </p>
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
