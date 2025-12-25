import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import api from '../services/api';
import { FaCalendarAlt, FaTint, FaBolt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './PeriodTracker.css';


const PeriodTracker = () => {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [trackedDays, setTrackedDays] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Form state
  const [flow, setFlow] = useState('medium');
  const [cramps, setCramps] = useState(5);
  const [symptoms, setSymptoms] = useState([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadPeriodData();
    loadPrediction();
  }, []);

  const loadPeriodData = async () => {
    try {
      const response = await api.get('/api/period/history');
      const entries = response.data.entries || [];
      
      const tracked = {};
      entries.forEach(entry => {
        tracked[entry.date] = entry;
      });
      setTrackedDays(tracked);
    } catch (error) {
      console.error('Error loading period data:', error);
    }
  };

  const loadPrediction = async () => {
    try {
      const response = await api.get('/api/period/predict');
      setPrediction(response.data);
    } catch (error) {
      console.error('Error loading prediction:', error);
    }
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    const dateStr = formatDate(date);
    
    if (trackedDays[dateStr]) {
      const existing = trackedDays[dateStr];
      setFlow(existing.flow);
      setCramps(existing.cramps);
      setSymptoms(existing.symptoms || []);
      setNotes(existing.notes || '');
    } else {
      setFlow('medium');
      setCramps(5);
      setSymptoms([]);
      setNotes('');
    }
    
    setShowModal(true);
  };

  const handleSaveEntry = async () => {
    try {
      const entry = {
        date: formatDate(selectedDate),
        flow,
        cramps,
        symptoms,
        notes
      };

      await api.post('/api/period/track', entry);
      
      setTrackedDays({
        ...trackedDays,
        [entry.date]: entry
      });
      
      setShowModal(false);
      loadPrediction();
    } catch (error) {
      console.error('Error saving entry:', error);
    }
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getFlowColor = (flowType) => {
    const colors = {
      spotting: '#ffc5c5',
      light: '#ff9999',
      medium: '#ff6b6b',
      heavy: '#cc0000'
    };
    return colors[flowType] || '#e0e0e0';
  };

  const toggleSymptom = (symptom) => {
    if (symptoms.includes(symptom)) {
      setSymptoms(symptoms.filter(s => s !== symptom));
    } else {
      setSymptoms([...symptoms, symptom]);
    }
  };

  const changeMonth = (direction) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
  };

  const handleDeleteEntry = async () => {
  try {
    await api.delete(`/api/period/track/${formatDate(selectedDate)}`);
    
    // Remove from local state
    const updated = { ...trackedDays };
    delete updated[formatDate(selectedDate)];
    setTrackedDays(updated);
    
    setShowModal(false);
    setShowDeleteConfirm(false);
    loadPrediction();
  } catch (error) {
    console.error('Error deleting entry:', error);
  }
};


  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="period-tracker-container">
      <div className="tracker-header">
        <h1>Period Tracker 📅</h1>
        <p>Track your cycle and get personalized predictions</p>
      </div>

      {/* Prediction Card */}
{prediction && prediction.next_period_date && (
  <div className="prediction-card">
    <div className="prediction-icon">🔮</div>
    <div className="prediction-content">
      <h3>Next Period Prediction</h3>
      <p className="prediction-date">
        {new Date(prediction.next_period_date + 'T00:00:00').toLocaleDateString('en-US', { 
          month: 'long', 
          day: 'numeric',
          year: 'numeric'
        })}
      </p>
      <p className="prediction-confidence">
        Confidence: <strong>{prediction.confidence}</strong>
      </p>
      <p className="cycle-info">
        Average cycle: {prediction.average_cycle_length} days
      </p>
      {prediction.message && (
        <p className="prediction-message">{prediction.message}</p>
      )}
    </div>
  </div>
)}

{/* No prediction yet */}
{prediction && !prediction.next_period_date && (
  <div className="prediction-card no-prediction">
    <div className="prediction-icon">📊</div>
    <div className="prediction-content">
      <h3>Start Tracking for Predictions</h3>
      <p className="prediction-message">
        {prediction.message || "Track at least 3 days to get personalized predictions"}
      </p>
    </div>
  </div>
)}


      {/* Calendar */}
      <div className="calendar-container">
        <div className="calendar-header">
          <button onClick={() => changeMonth(-1)} className="month-nav">
            <FaChevronLeft />
          </button>
          <h2>{monthName}</h2>
          <button onClick={() => changeMonth(1)} className="month-nav">
            <FaChevronRight />
          </button>
        </div>

        <div className="calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="weekday">{day}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {getDaysInMonth().map((date, index) => {
            if (!date) {
              return <div key={`empty-${index}`} className="calendar-day empty"></div>;
            }

            const dateStr = formatDate(date);
            const tracked = trackedDays[dateStr];
            const isToday = formatDate(new Date()) === dateStr;

            return (
              <div
                key={dateStr}
                className={`calendar-day ${isToday ? 'today' : ''} ${tracked ? 'tracked' : ''}`}
                onClick={() => handleDateClick(date)}
                style={{
                  backgroundColor: tracked ? getFlowColor(tracked.flow) : 'transparent'
                }}
              >
                <span className="day-number">{date.getDate()}</span>
                {tracked && (
                  <div className="day-indicators">
                    <FaTint className="flow-icon" />
                    {tracked.cramps > 7 && <FaBolt className="cramp-icon" />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="legend">
        <h3>Flow Levels</h3>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#ffc5c5' }}></div>
            <span>Spotting</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#ff9999' }}></div>
            <span>Light</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#ff6b6b' }}></div>
            <span>Medium</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#cc0000' }}></div>
            <span>Heavy</span>
          </div>
        </div>
      </div>

      {/* Tracking Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Track Your Day</h2>
            <p className="modal-date">
              {selectedDate?.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric',
                year: 'numeric'
              })}
            </p>

            {/* Flow Selection */}
            <div className="form-group">
              <label>Flow Level</label>
              <div className="flow-options">
                {['spotting', 'light', 'medium', 'heavy'].map(level => (
                  <button
                    key={level}
                    className={`flow-btn ${flow === level ? 'active' : ''}`}
                    onClick={() => setFlow(level)}
                    style={{
                      backgroundColor: flow === level ? getFlowColor(level) : '#f0f0f0'
                    }}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Cramps Slider */}
            <div className="form-group">
              <label>Cramps Pain Level: {cramps}/10</label>
              <input
                type="range"
                min="0"
                max="10"
                value={cramps}
                onChange={(e) => setCramps(parseInt(e.target.value))}
                className="cramps-slider"
              />
            </div>

            {/* Symptoms */}
            <div className="form-group">
              <label>Symptoms</label>
              <div className="symptoms-grid">
                {['Headache', 'Mood Swings', 'Bloating', 'Fatigue', 'Back Pain', 'Nausea'].map(symptom => (
                  <button
                    key={symptom}
                    className={`symptom-btn ${symptoms.includes(symptom) ? 'active' : ''}`}
                    onClick={() => toggleSymptom(symptom)}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label>Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes..."
                rows="3"
              />
            </div>

            {/* Actions */}
            {/* Actions */}
<div className="modal-actions">
  {trackedDays[formatDate(selectedDate)] && (
    <button 
      onClick={() => setShowDeleteConfirm(true)} 
      className="btn-delete"
    >
      Delete Entry
    </button>
  )}
  <button onClick={() => setShowModal(false)} className="btn-cancel">
    Cancel
  </button>
  <button onClick={handleSaveEntry} className="btn-save">
    Save Entry
  </button>
</div>

{/* Delete Confirmation */}
{showDeleteConfirm && (
  <div className="delete-confirm">
    <p>Are you sure you want to delete this entry?</p>
    <div className="delete-actions">
      <button onClick={() => setShowDeleteConfirm(false)} className="btn-cancel-delete">
        No, Keep It
      </button>
      <button onClick={handleDeleteEntry} className="btn-confirm-delete">
        Yes, Delete
      </button>
    </div>
  </div>
)}

          </div>
        </div>
      )}
    </div>
  );
};

export default PeriodTracker;
