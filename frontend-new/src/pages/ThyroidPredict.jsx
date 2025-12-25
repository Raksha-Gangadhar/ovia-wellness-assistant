import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import api from '../services/api';
import { FaHeartbeat, FaCheckCircle, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import './ThyroidPredict.css';

const ThyroidPredict = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [thyroidInfo, setThyroidInfo] = useState(null);

  const [formData, setFormData] = useState({
    age: '',
    tsh: '',
    t3: '',
    t4u: '',
    fti: ''
  });

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadThyroidInfo();
  }, [navigate]);

  const loadThyroidInfo = async () => {
    try {
      const response = await api.get('/api/thyroid/info');
      setThyroidInfo(response.data);
    } catch (error) {
      console.error('Error loading thyroid info:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/api/thyroid/predict', {
        age: parseFloat(formData.age),
        tsh: parseFloat(formData.tsh),
        t3: parseFloat(formData.t3),
        t4u: parseFloat(formData.t4u),
        fti: parseFloat(formData.fti)
      });

      setResult(response.data);
      setLoading(false);
      
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
      alert(error.response?.data?.detail || 'Error making prediction. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      age: '',
      tsh: '',
      t3: '',
      t4u: '',
      fti: ''
    });
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="thyroid-page">
      {/* Hero Section */}
      <section className="thyroid-hero">
        <div className="hero-content">
          <h1>Thyroid Function Analysis 🦋</h1>
          <p>AI-powered thyroid condition prediction with 97% accuracy</p>
          <button onClick={() => setShowInfo(!showInfo)} className="btn-info-hero">
            <FaInfoCircle /> {showInfo ? 'Hide Information' : 'Learn More'}
          </button>
        </div>
      </section>

      {/* Info Section */}
      {showInfo && thyroidInfo && (
        <section className="info-section">
          <div className="info-content">
            <h2>{thyroidInfo.title}</h2>
            <p className="info-description">{thyroidInfo.description}</p>
            
            <div className="parameters-list">
              <h3>Required Blood Test Parameters:</h3>
              <div className="parameters-grid">
                {thyroidInfo.required_parameters.map((param, index) => (
                  <div key={index} className="parameter-card">
                    <h4>{param.name}</h4>
                    <p className="param-unit">{param.unit}</p>
                    <p className="param-range">Normal: {param.normal_range}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="conditions-info">
              <h3>Thyroid Conditions:</h3>
              <div className="conditions-grid">
                {thyroidInfo.conditions.map((condition, index) => (
                  <div key={index} className="condition-info-card">
                    <h4>{condition.name}</h4>
                    <p>{condition.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Form Section */}
      <section className="form-section">
        <div className="section-header">
          <h2>Enter Your Test Results</h2>
          <p>Fill in your recent thyroid blood test results below</p>
        </div>

        <form onSubmit={handleSubmit} className="thyroid-form">
          <div className="input-grid">
            <div className="input-field">
              <label>Age (years)</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="35"
                required
                min="18"
                max="100"
              />
            </div>

            <div className="input-field">
              <label>
                TSH (mIU/L)
                <span className="hint">Normal: 0.4 - 4.5</span>
              </label>
              <input
                type="number"
                name="tsh"
                value={formData.tsh}
                onChange={handleChange}
                placeholder="2.5"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="input-field">
              <label>
                T3 (ng/mL)
                <span className="hint">Normal: 0.8 - 2.0</span>
              </label>
              <input
                type="number"
                name="t3"
                value={formData.t3}
                onChange={handleChange}
                placeholder="1.4"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="input-field">
              <label>
                T4U (ratio)
                <span className="hint">Normal: 0.8 - 1.3</span>
              </label>
              <input
                type="number"
                name="t4u"
                value={formData.t4u}
                onChange={handleChange}
                placeholder="1.0"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="input-field">
              <label>
                FTI (Free Thyroxine Index)
                <span className="hint">Normal: 4.0 - 12.0</span>
              </label>
              <input
                type="number"
                name="fti"
                value={formData.fti}
                onChange={handleChange}
                placeholder="8.0"
                required
                min="0"
                step="0.1"
              />
            </div>
          </div>

          <div className="form-buttons">
            <button type="button" onClick={resetForm} className="btn-reset-full">
              Reset Form
            </button>
            <button type="submit" disabled={loading} className="btn-predict-full">
              {loading ? 'Analyzing...' : 'Analyze Thyroid Function'}
            </button>
          </div>
        </form>
      </section>

      {/* Results Section */}
      {result && (
        <section id="results" className="results-section" style={{ borderTopColor: result.color }}>
          <div className="results-hero" style={{ background: result.color }}>
            <div className="result-icon-large">{result.icon}</div>
            <h2>Thyroid Analysis Results</h2>
          </div>

          <div className="results-content">
            {/* Condition Display */}
            <div className="condition-display">
              <div className="condition-badge" style={{ borderColor: result.color, backgroundColor: result.color + '20' }}>
                <h3 style={{ color: result.color }}>{result.condition}</h3>
                <p className="confidence-text">Confidence: {result.confidence}%</p>
                <p className="severity-text">Severity: {result.severity}</p>
              </div>
              <div className="description-box">
                <p>{result.description}</p>
              </div>
            </div>

            {/* Probability Distribution */}
            <div className="probability-section">
              <h3>Condition Probabilities</h3>
              <div className="probability-bars">
                <div className="prob-item">
                  <div className="prob-header">
                    <span>Normal Function</span>
                    <span className="prob-value">{result.all_probabilities.normal}%</span>
                  </div>
                  <div className="prob-bar">
                    <div 
                      className="prob-fill normal" 
                      style={{ width: `${result.all_probabilities.normal}%` }}
                    ></div>
                  </div>
                </div>

                <div className="prob-item">
                  <div className="prob-header">
                    <span>Hyperthyroidism</span>
                    <span className="prob-value">{result.all_probabilities.hyperthyroid}%</span>
                  </div>
                  <div className="prob-bar">
                    <div 
                      className="prob-fill hyper" 
                      style={{ width: `${result.all_probabilities.hyperthyroid}%` }}
                    ></div>
                  </div>
                </div>

                <div className="prob-item">
                  <div className="prob-header">
                    <span>Hypothyroidism</span>
                    <span className="prob-value">{result.all_probabilities.hypothyroid}%</span>
                  </div>
                  <div className="prob-bar">
                    <div 
                      className="prob-fill hypo" 
                      style={{ width: `${result.all_probabilities.hypothyroid}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hormone Analysis */}
            <div className="hormone-analysis-section">
              <h3>Detailed Hormone Analysis</h3>
              <div className="hormone-cards">
                {Object.entries(result.hormone_analysis).map(([key, data]) => (
                  <div key={key} className="hormone-card">
                    <h4>{key.toUpperCase()}</h4>
                    <p className={`hormone-value ${data.status.toLowerCase()}`}>
                      {data.value}
                    </p>
                    <span className="hormone-status">{data.status}</span>
                    <span className="hormone-range">{data.normal_range}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="recommendations-section">
              <h3>Recommendations</h3>
              <div className="recommendations-list">
                {result.recommendations.map((rec, index) => (
                  <div key={index} className="recommendation-item">
                    <FaCheckCircle className="rec-icon" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={resetForm} className="btn-new-assessment">
              Run New Analysis
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default ThyroidPredict;
