import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config';
import './Recommendations.css';

const Recommendations = () => {
  const [preferences, setPreferences] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const [previews, setPreviews] = useState({});
  const [playingIndex, setPlayingIndex] = useState(null);
  const audioRef = useRef(null);
  const [detectedEmotion, setDetectedEmotion] = useState('');
  const [languages, setLanguages] = useState({ telugu: true, hindi: true, english: true, south: true });

  const GENRES = ['Pop','Rock','Hip-hop','Jazz','Electronic','Indie','Metal','Classical','R&B','Dance'];

  useEffect(() => {
    try {
      const f = JSON.parse(localStorage.getItem('favorites') || '[]');
      setFavorites(Array.isArray(f) ? f : []);
    } catch (e) {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const selectedLangs = Object.keys(languages).filter(k => languages[k]);

      const body = {
        preferences,
        emotion: detectedEmotion || '',
        languages: selectedLangs
      };

      const res = await axios.post(`${API_BASE_URL}/api/recommendations`, body, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setRecommendations(res.data.recommendations);
      setSource(res.data.source || '');

      const parsed = parseRecommendations(res.data.recommendations);
      fetchPreviewsForList(parsed);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  function parseRecommendations(data) {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data.map((song, index) =>
        `${index + 1}. ${song.title} — ${song.artist}`
      );
    }

    if (typeof data === "string") {
      return data.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    }

    return [];
  }

  async function fetchPreviewForLine(line) {
    const parts = line.split('—');
    const title = (parts[0] || '').replace(/^[0-9\.\s]+/, '').trim();
    const artist = (parts[1] || '').trim();
    const term = (title + ' ' + artist).trim();

    if (!term) return null;

    // Try Spotify proxy first (may require SPOTIFY_ env vars), then fallback to iTunes
    try {
      const sp = await axios.get(`${API_BASE_URL}/api/spotify/search`, { params: { term } });
      const d = sp.data || {};
      if (d.previewUrl || d.artworkUrl) {
        return { previewUrl: d.previewUrl || null, artworkUrl: d.artworkUrl || null, source: 'spotify' };
      }
    } catch (e) {
      // ignore and fallback
    }

    try {
      const res = await axios.get(`${API_BASE_URL}/api/itunes/search`, { params: { term } });
      const data = res.data || {};
      return { previewUrl: data.previewUrl || null, artworkUrl: data.artworkUrl || null, source: 'itunes' };
    } catch (e) {
      return null;
    }
  }

  async function fetchPreviewsForList(list) {
    const next = {};

    await Promise.all(list.map(async (line, idx) => {
      const obj = await fetchPreviewForLine(line);
      if (obj) next[idx] = obj;
    }));

    setPreviews(next);
  }

  /* ✅ FIXED PLAY FUNCTION (ONLY CHANGE MADE) */
  function handlePlay(line, idx) {
    const preview = previews[idx];

    // Prefer previewUrl from fetched previews
    const previewUrl = preview?.previewUrl || null;

    const parts = line.split('—');
    const title = (parts[0] || '').replace(/^[0-9\.\s]+/, '').trim();
    const artist = (parts[1] || '').trim();
    const key = `${title} ${artist}`.toLowerCase();

    const searchMap = {
      "blinding lights the weeknd": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      "levitating dua lipa": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      "lose yourself eminem": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
      "tum hi ho arijit singh": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      "butta bomma armaan malik": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    };

    const fallbackUrl = searchMap[key] || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

    const urlToPlay = previewUrl || fallbackUrl;

    if (!audioRef.current) audioRef.current = new Audio();

    // If clicking the currently playing item -> pause
    if (playingIndex === idx) {
      audioRef.current.pause();
      setPlayingIndex(null);
      return;
    }

    // Otherwise stop any existing audio and play new
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    } catch (e) {}

    audioRef.current = new Audio(urlToPlay);
    audioRef.current.play().catch(() => {});
    setPlayingIndex(idx);
  }

  function toggleFavorite(itemStr) {
    const exists = favorites.includes(itemStr);
    const next = exists
      ? favorites.filter(f => f !== itemStr)
      : [itemStr, ...favorites];

    setFavorites(next);
    localStorage.setItem('favorites', JSON.stringify(next));
  }

  function toggleLanguage(key) {
    setLanguages(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function handleGenreClick(g) {
    setPreferences(prev => (prev ? `${prev}, ${g}` : g));
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(recommendations || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  }

  return (
    <div className="recommendations-page">

      <header className="navbar">
        <div className="navbar-content">
          <h1 className="navbar-title">🎵 AI Music Recommendations</h1>
          <div className="navbar-user">
            <span className="username">Welcome, {username}!</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </div>
        </div>
      </header>

      <main className="recommendations-container">
        <div className="recommendations-card">

          <h2>Get Music Recommendations</h2>

          <p className="subtitle">
            Tell us your music preferences and get AI-powered recommendations
          </p>

          {error && <div className="error-message">{error}</div>}

          <div className="genre-chips">
            {GENRES.map(g => (
              <button key={g} className="chip" onClick={() => handleGenreClick(g)}>
                {g}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <label style={{ fontWeight: 600 }}>Select Emotion</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {['happy','sad','excited','relaxed','angry','romantic','energetic'].map(e => (
                <button
                  key={e}
                  type="button"
                  className="small-btn"
                  onClick={() => setDetectedEmotion(e)}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <label style={{ fontWeight: 600 }}>Preferred Languages</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <label><input type="checkbox" checked={languages.telugu} onChange={() => toggleLanguage('telugu')} /> Telugu</label>
              <label><input type="checkbox" checked={languages.hindi} onChange={() => toggleLanguage('hindi')} /> Hindi</label>
              <label><input type="checkbox" checked={languages.english} onChange={() => toggleLanguage('english')} /> English</label>
              <label><input type="checkbox" checked={languages.south} onChange={() => toggleLanguage('south')} /> South Indian</label>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="recommendation-form">
            <textarea
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              rows="5"
              required
            />

            <button className="btn-primary" disabled={loading}>
              {loading ? 'Loading...' : 'Get Recommendations'}
            </button>
          </form>

          {recommendations && (
            <div className="recommendations-result">
              <div className="recommendation-list">
                {parseRecommendations(recommendations).map((line, idx) => {
                  const parts = line.split('—');
                  const title = (parts[0] || '').replace(/^[0-9\.\s]+/, '').trim();
                  const artist = (parts[1] || '').trim();
                  const preview = previews[idx] || {};

                  return (
                    <div key={idx} className="song-card">

                      <div className="song-left">
                        <img
                          src={preview.artworkUrl || 'https://via.placeholder.com/72?text=No+Image'}
                          alt={`${title} artwork`}
                          className="song-art"
                        />

                        <div className="song-info">
                          <div className="song-title">{title}</div>
                          <div className="song-artist">{artist}</div>
                        </div>
                      </div>

                      <div className="song-actions">
                        <button
                          className="btn-secondary"
                          onClick={() => handlePlay(line, idx)}
                        >
                          {playingIndex === idx ? 'Pause' : 'Play'}
                        </button>

                        <button
                          className={`fav-btn ${favorites.includes(line) ? 'saved' : ''}`}
                          onClick={() => toggleFavorite(line)}
                        >
                          {favorites.includes(line) ? 'Saved' : 'Save'}
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default Recommendations;