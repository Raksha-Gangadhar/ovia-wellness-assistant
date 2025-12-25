import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import api from '../services/api';
import { FaMicroscope, FaCheckCircle, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import './PCOSPredict.css';

const PCOSPredict = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [pcosInfo, setPcosInfo] = useState(null);

  const [formData, setFormData] = useState({
    age: '',
    fh: '',
    lh: '',
    fsh: '',
    amh: '',
    bmi: '',
    testosterone: ''
  });

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadPCOSInfo();
  }, [navigate]);

  const loadPCOSInfo = async () => {
    try {
      const response = await api.get('/api/pcos/info');
      setPcosInfo(response.data);
    } catch (error) {
      console.error('Error loading PCOS info:', error);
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
      console.log('Sending data:', formData);
      
      const response = await api.post('/api/pcos/predict', {
        age: parseFloat(formData.age),
        fh: parseFloat(formData.fh),
        lh: parseFloat(formData.lh),
        fsh: parseFloat(formData.fsh),
        amh: parseFloat(formData.amh),
        bmi: parseFloat(formData.bmi),
        testosterone: parseFloat(formData.testosterone)
      });

      console.log('Response:', response.data);
      setResult(response.data);
      setLoading(false);
      
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Error details:', error.response?.data || error.message);
      setLoading(false);
      
      const errorMessage = error.response?.data?.detail || 'Error making prediction. Please try again.';
      alert(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      age: '',
      fh: '',
      lh: '',
      fsh: '',
      amh: '',
      bmi: '',
      testosterone: ''
    });
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pcos-page">
      {/* Hero Section */}
      <section className="pcos-hero">
        <div className="hero-content">
          <h1>PCOS Risk Assessment 🔬</h1>
          <p>AI-powered prediction using hormone levels with 93% accuracy</p>
          <button onClick={() => setShowInfo(!showInfo)} className="btn-info-hero">
            <FaInfoCircle /> {showInfo ? 'Hide Information' : 'Learn More'}
          </button>
        </div>
      </section>

      {/* Info Section */}
      {showInfo && pcosInfo && (
        <section className="info-section">
          <div className="info-content">
            <h2>{pcosInfo.title}</h2>
            <p className="info-description">{pcosInfo.description}</p>
            
            <div className="parameters-list">
              <h3>Required Blood Test Parameters:</h3>
              <div className="parameters-grid">
                {pcosInfo.required_parameters.map((param, index) => (
                  <div key={index} className="parameter-card">
                    <h4>{param.name}</h4>
                    <p className="param-unit">{param.unit}</p>
                    <p className="param-range">Normal: {param.normal_range}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="key-indicator-box">
              <strong>⚠️ Key Indicator:</strong> {pcosInfo.key_indicator}
            </div>
          </div>
        </section>
      )}

      {/* Form Section */}
      <section className="form-section">
        <div className="section-header">
          <h2>Enter Your Test Results</h2>
          <p>Fill in your recent blood test results below</p>
        </div>

        <form onSubmit={handleSubmit} className="pcos-form">
          <div className="input-grid">
            <div className="input-field">
              <label>Age (years)</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="25"
                required
                min="18"
                max="50"
              />
            </div>

            <div className="input-field">
              <label>BMI (kg/m²)</label>
              <input
                type="number"
                name="bmi"
                value={formData.bmi}
                onChange={handleChange}
                placeholder="22.5"
                required
                min="10"
                max="60"
                step="0.1"
              />
            </div>

            <div className="input-field">
              <label>
                LH (mIU/mL)
                <span className="hint">Normal: 1.9-12.5</span>
              </label>
              <input
                type="number"
                name="lh"
                value={formData.lh}
                onChange={handleChange}
                placeholder="8.5"
                required
                min="0"
                step="0.1"
              />
            </div>

            <div className="input-field">
              <label>
                FSH (mIU/mL)
                <span className="hint">Normal: 4.7-21.5</span>
              </label>
              <input
                type="number"
                name="fsh"
                value={formData.fsh}
                onChange={handleChange}
                placeholder="6.2"
                required
                min="0"
                step="0.1"
              />
            </div>

            <div className="input-field">
              <label>
                AMH (ng/mL)
                <span className="hint">Normal: 1.0-4.0</span>
              </label>
              <input
                type="number"
                name="amh"
                value={formData.amh}
                onChange={handleChange}
                placeholder="3.2"
                required
                min="0"
                step="0.1"
              />
            </div>

            <div className="input-field">
              <label>
                Testosterone (ng/dL)
                <span className="hint">Normal: 15-70</span>
              </label>
              <input
                type="number"
                name="testosterone"
                value={formData.testosterone}
                onChange={handleChange}
                placeholder="45"
                required
                min="0"
                step="0.1"
              />
            </div>

            <div className="input-field">
              <label>
                Follicle Count
                <span className="hint">From ultrasound</span>
              </label>
              <input
                type="number"
                name="fh"
                value={formData.fh}
                onChange={handleChange}
                placeholder="12"
                required
                min="0"
                step="1"
              />
            </div>
          </div>

          <div className="form-buttons">
            <button type="button" onClick={resetForm} className="btn-reset-full">
              Reset Form
            </button>
            <button type="submit" disabled={loading} className="btn-predict-full">
              {loading ? 'Analyzing...' : 'Get PCOS Risk Assessment'}
            </button>
          </div>
        </form>
      </section>

      {/* Results Section */}
      {result && (
        <section id="results" className="results-section" style={{ borderTopColor: result.color }}>
          <div className="results-hero" style={{ background: result.color }}>
            <FaMicroscope className="results-icon" />
            <h2>Your PCOS Risk Assessment</h2>
          </div>

          <div className="results-content">
            {/* Risk Score */}
            <div className="risk-display">
              <div className="risk-circle" style={{ borderColor: result.color }}>
                <span className="risk-percentage" style={{ color: result.color }}>
                  {result.risk_score}%
                </span>
                <span className="risk-label">{result.risk_level}</span>
              </div>
              <div className="recommendation-box">
                <h3>Recommendation</h3>
                <p>{result.recommendation}</p>
              </div>
            </div>

            {/* Hormone Analysis */}
            <div className="analysis-section">
              <h3>Detailed Hormone Analysis</h3>
              <div className="hormone-cards">
                <div className="hormone-card">
                  <h4>LH/FSH Ratio</h4>
                  <p className={`value ${result.hormone_analysis.lh_fsh_ratio > 2 ? 'high' : 'normal'}`}>
                    {result.hormone_analysis.lh_fsh_ratio}
                  </p>
                  <span className="status">{result.hormone_analysis.lh_fsh_status}</span>
                </div>

                <div className="hormone-card">
                  <h4>AMH Level</h4>
                  <p className={`value ${result.hormone_analysis.amh > 4 ? 'high' : 'normal'}`}>
                    {result.hormone_analysis.amh} ng/mL
                  </p>
                  <span className="status">{result.hormone_analysis.amh_status}</span>
                </div>

                <div className="hormone-card">
                  <h4>Testosterone</h4>
                  <p className={`value ${result.hormone_analysis.testosterone > 50 ? 'high' : 'normal'}`}>
                    {result.hormone_analysis.testosterone} ng/dL
                  </p>
                  <span className="status">{result.hormone_analysis.testosterone_status}</span>
                </div>

                <div className="hormone-card">
                  <h4>BMI</h4>
                  <p className={`value ${result.hormone_analysis.bmi > 25 ? 'high' : 'normal'}`}>
                    {result.hormone_analysis.bmi}
                  </p>
                  <span className="status">{result.hormone_analysis.bmi_status}</span>
                </div>
              </div>
            </div>

            {/* Key Indicators */}
            <div className="indicators-section">
              <h3>Key PCOS Indicators</h3>
              <div className="indicators-list-full">
                {Object.entries(result.key_indicators).map(([key, value]) => (
                  <div key={key} className={`indicator-badge ${value ? 'present' : 'absent'}`}>
                    {value ? <FaExclamationTriangle /> : <FaCheckCircle />}
                    <span>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={resetForm} className="btn-new-assessment">
              Run New Assessment
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default PCOSPredict;
