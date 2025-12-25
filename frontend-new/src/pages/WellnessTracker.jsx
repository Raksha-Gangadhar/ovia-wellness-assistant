import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import api from '../services/api';
import { FaSmile, FaMeh, FaFrown, FaBolt, FaBed, FaTint, FaRunning, FaBrain, FaChartLine } from 'react-icons/fa';
import './WellnessTracker.css';

const Wellness = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('track'); // track or stats
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);


  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    mood: 'good',
    energy_level: 7,
    sleep_hours: 7,
    sleep_quality: 'good',
    water_intake: 8,
    exercise_minutes: 30,
    stress_level: 5,
    notes: ''
  });

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadTodayEntry();
    loadStats();
    loadHistory();
  }, [navigate]);

  const loadTodayEntry = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await api.get(`/api/wellness/entry/${today}`);
      if (response.data.entry) {
        setFormData(response.data.entry);
      }
    } catch (error) {
      console.error('Error loading today entry:', error);
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.get('/api/wellness/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await api.get('/api/wellness/history?days=7');
      setHistory(response.data.history);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/api/wellness/track', formData);
      //alert('Wellness data saved successfully! 🎉');
      loadStats();
      loadHistory();
      setLoading(false);
    } catch (error) {
      console.error('Error saving wellness data:', error);
      alert('Error saving data. Please try again.');
      setLoading(false);
    }
  };

  const deleteWellnessEntry = async (entryId) => {
  const userEmail = authService.getCurrentUser().email; // Make sure this returns the correct email
  //if (!window.confirm("Are you sure you want to delete this entry?")) return;
  try {
    await api.delete(`/api/wellness/delete/${entryId}?user_email=${userEmail}`);
    //alert("Entry deleted!");
    loadHistory();
    loadStats();
  } catch (error) {
    //alert("Error deleting entry. Please try again.");
  }
};



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const moodEmojis = {
    happy: '😊',
    good: '🙂',
    okay: '😐',
    sad: '😢',
    stressed: '😰'
  };

  return (
    <div className="wellness-page">
      {/* Header */}
      <div className="wellness-header">
        <h1>Wellness Tracker 🌟</h1>
        <p>Track your daily wellness and build healthy habits</p>
      </div>

      {/* Tabs */}
      <div className="wellness-tabs">
        <button 
          className={`tab-btn ${activeTab === 'track' ? 'active' : ''}`}
          onClick={() => setActiveTab('track')}
        >
          Track Today
        </button>
        <button 
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          My Stats & Insights
        </button>
      </div>

      {/* Track Tab */}
      {activeTab === 'track' && (
        <div className="track-section">
          <form onSubmit={handleSubmit} className="wellness-form">
            {/* Date Selector */}
            <div className="form-group">
              <label>📅 Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            {/* Mood */}
            <div className="form-group">
              <label>😊 How are you feeling today?</label>
              <div className="mood-selector">
                {Object.keys(moodEmojis).map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    className={`mood-btn ${formData.mood === mood ? 'selected' : ''}`}
                    onClick={() => setFormData({ ...formData, mood })}
                  >
                    <span className="mood-emoji">{moodEmojis[mood]}</span>
                    <span className="mood-label">{mood}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Level */}
            <div className="form-group">
              <label>
                <FaBolt /> Energy Level: {formData.energy_level}/10
              </label>
              <input
                type="range"
                name="energy_level"
                min="1"
                max="10"
                value={formData.energy_level}
                onChange={handleChange}
                className="slider"
              />
              <div className="slider-labels">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            {/* Sleep */}
            <div className="form-row">
              <div className="form-group">
                <label><FaBed /> Sleep Hours</label>
                <input
                  type="number"
                  name="sleep_hours"
                  value={formData.sleep_hours}
                  onChange={handleChange}
                  min="0"
                  max="24"
                  step="0.5"
                  required
                />
              </div>

              <div className="form-group">
                <label>Sleep Quality</label>
                <select
                  name="sleep_quality"
                  value={formData.sleep_quality}
                  onChange={handleChange}
                  required
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
            </div>

            {/* Water & Exercise */}
            <div className="form-row">
              <div className="form-group">
                <label><FaTint /> Water Intake (glasses)</label>
                <input
                  type="number"
                  name="water_intake"
                  value={formData.water_intake}
                  onChange={handleChange}
                  min="0"
                  max="20"
                  required
                />
              </div>

              <div className="form-group">
                <label><FaRunning /> Exercise (minutes)</label>
                <input
                  type="number"
                  name="exercise_minutes"
                  value={formData.exercise_minutes}
                  onChange={handleChange}
                  min="0"
                  max="300"
                  required
                />
              </div>
            </div>

            {/* Stress Level */}
            <div className="form-group">
              <label>
                <FaBrain /> Stress Level: {formData.stress_level}/10
              </label>
              <input
                type="range"
                name="stress_level"
                min="1"
                max="10"
                value={formData.stress_level}
                onChange={handleChange}
                className="slider stress-slider"
              />
              <div className="slider-labels">
                <span>Calm</span>
                <span>Very Stressed</span>
              </div>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label>📝 Notes (optional)</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="How was your day? Any thoughts or reflections..."
                rows="4"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-save-wellness">
              {loading ? 'Saving...' : 'Save Today\'s Wellness'}
            </button>
          </form>

          {/* Recent History */}
          {history.length > 0 && (
            <div className="recent-history">
              <h3>Recent Entries</h3>
              <div className="history-cards">
                {history.slice(0, 7).map((entry, index) => (
                  <div key={index} className="history-card">
                    <div className="history-date">{entry.date}</div>
                    <div className="history-mood">{moodEmojis[entry.mood]}</div>
                    <div className="history-stats">
                      <span>⚡ {entry.energy_level}</span>
                      <span>😴 {entry.sleep_hours}h</span>
                      <span>💧 {entry.water_intake}</span>
                    </div>
                    <button
  className="delete-btn"
  onClick={() => {
    setDeleteId(entry.id);
    setShowDeleteConfirm(true);
  }}
>
  🗑️
</button>
{showDeleteConfirm && (
  <div className="delete-modal">
    <div className="delete-modal-content">
      <p>Are you sure you want to delete this entry?</p>
      <button onClick={() => {
        deleteWellnessEntry(deleteId);
        setShowDeleteConfirm(false);
        setDeleteId(null);
      }} className="yes-delete">Yes, Delete</button>
      <button onClick={() => setShowDeleteConfirm(false)} className="no-delete">No, Keep It</button>
    </div>
  </div>
)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div className="stats-section">
          {stats.total_entries === 0 || stats.total_entries === undefined ? (
            <div className="empty-stats">
              <FaChartLine size={64} color="#ccc" />
              <h3>No data yet</h3>
              <p>Start tracking your wellness to see insights and statistics</p>
            </div>
          ) : (
            <>
              {/* Overview Cards */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon energy">⚡</div>
                  <div className="stat-value">{stats.averages.energy_level}/10</div>
                  <div className="stat-label">Avg Energy</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon sleep">😴</div>
                  <div className="stat-value">{stats.averages.sleep_hours}h</div>
                  <div className="stat-label">Avg Sleep</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon water">💧</div>
                  <div className="stat-value">{stats.averages.water_intake}</div>
                  <div className="stat-label">Avg Water</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon exercise">🏃</div>
                  <div className="stat-value">{stats.averages.exercise_minutes} min</div>
                  <div className="stat-label">Avg Exercise</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon stress">🧘</div>
                  <div className="stat-value">{stats.averages.stress_level}/10</div>
                  <div className="stat-label">Avg Stress</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon streak">🔥</div>
                  <div className="stat-value">{stats.tracking_streak}</div>
                  <div className="stat-label">Days Tracked</div>
                </div>
              </div>

              {/* Insights */}
              <div className="insights-section">
                <h3>💡 Insights & Recommendations</h3>
                <div className="insights-list">
                  {stats.insights.map((insight, index) => (
                    <div key={index} className="insight-item">
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mood Distribution */}
              <div className="mood-distribution">
                <h3>😊 Mood Distribution</h3>
                <div className="mood-chart">
                  {Object.entries(stats.mood_distribution).map(([mood, count]) => (
                    <div key={mood} className="mood-bar-container">
                      <div className="mood-bar-label">
                        <span>{moodEmojis[mood]}</span>
                        <span>{mood}</span>
                      </div>
                      <div className="mood-bar-wrapper">
                        <div 
                          className="mood-bar" 
                          style={{ width: `${(count / stats.total_entries) * 100}%` }}
                        ></div>
                        <span className="mood-count">{count} days</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Wellness;
