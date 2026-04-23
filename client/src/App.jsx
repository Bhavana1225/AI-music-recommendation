import { Routes, Route, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Recommendations from './components/Recommendations';
import './App.css';

function App() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/recommendations');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="App">
      <Routes>
        <Route
          path="/"
          element={
            <div className="home-page">
              <header className="home-header">
                <div className="header-content">
                  <h1 className="logo">🎵 AI Music Recommendations</h1>
                  <p className="tagline">Discover Music That Matches Your Taste</p>
                </div>
              </header>

              <main className="home-main">
                <section className="hero">
                  <div className="hero-content">
                    <h2>Your Personal Music Discovery Engine</h2>
                    <p>Using advanced AI, we recommend songs tailored to your unique music preferences</p>
                    <button onClick={handleGetStarted} className="btn-cta">Get Started</button>
                  </div>
                </section>

                <section className="features">
                  <h3>Why Choose AI Music Recommendations?</h3>
                  <div className="features-grid">
                    <div className="feature-card">
                      <div className="feature-icon">🤖</div>
                      <h4>AI Powered</h4>
                      <p>Powered by Claude AI for intelligent recommendations</p>
                    </div>
                    <div className="feature-card">
                      <div className="feature-icon">🎧</div>
                      <h4>Personalized</h4>
                      <p>Get recommendations based on your unique taste</p>
                    </div>
                    <div className="feature-card">
                      <div className="feature-icon">🔐</div>
                      <h4>Secure</h4>
                      <p>Your data is protected with JWT authentication</p>
                    </div>
                  </div>
                </section>

                <section className="how-it-works">
                  <h3>How It Works</h3>
                  <div className="steps">
                    <div className="step">
                      <div className="step-number">1</div>
                      <h4>Create Account</h4>
                      <p>Sign up for free</p>
                    </div>
                    <div className="step">
                      <div className="step-number">2</div>
                      <h4>Share Preferences</h4>
                      <p>Tell us about your music taste</p>
                    </div>
                    <div className="step">
                      <div className="step-number">3</div>
                      <h4>Get Recommendations</h4>
                      <p>Receive AI-powered suggestions</p>
                    </div>
                  </div>
                </section>
              </main>

              <footer className="home-footer">
                <p>&copy; 2026 AI Music Recommendations. All rights reserved.</p>
              </footer>
            </div>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recommendations" element={<Recommendations />} />
      </Routes>
    </div>
  );
}

export default App;
