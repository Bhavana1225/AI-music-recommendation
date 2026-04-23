require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Log incoming Origin header for debugging CORS issues
app.use((req, res, next) => {
  console.log('Incoming Origin header:', req.headers.origin);
  next();
});

app.use(cors({
  origin: (origin, cb) => {
    console.log('CORS origin evaluator got:', origin);
    if (!origin) return cb(null, true);
    const ok = /^http:\/\/localhost(:\d+)?$/.test(origin);
    return cb(null, ok ? origin : false);
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Simple debug endpoint to echo Origin header
app.get('/debug/origin', (req, res) => {
  res.json({ originReceived: req.headers.origin || null });
});

// Root endpoint to confirm server is running
app.get('/', (req, res) => {
  res.send('<h1>AI Music Recommendation API</h1><p>Server is running. Use <code>/api/auth</code> and <code>/api/recommendations</code>.</p>');
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/recommendations', require('./routes/recommendations'));
app.use('/api/itunes', require('./routes/itunes'));
app.use('/api/spotify', require('./routes/spotify'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));