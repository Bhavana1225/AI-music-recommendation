const express = require('express');
const router = express.Router();

// Use global fetch when available (Node 18+), otherwise dynamic import node-fetch
async function doFetch(url, opts) {
  if (typeof fetch === 'function') return fetch(url, opts);
  const { default: nodeFetch } = await import('node-fetch');
  return nodeFetch(url, opts);
}

// Proxy to iTunes Search API to avoid CORS issues in browser
router.get('/search', async (req, res) => {
  try {
    const term = req.query.term;
    if (!term) return res.status(400).json({ message: 'term query required' });
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&limit=1&entity=song`;
    const r = await doFetch(url);
    if (!r.ok) return res.status(502).json({ message: 'iTunes fetch failed' });
    const data = await r.json();
    if (data.results && data.results[0]) {
      const item = data.results[0];
      return res.json({ previewUrl: item.previewUrl || null, artworkUrl: item.artworkUrl100 || item.artworkUrl60 || null, raw: item });
    }
    return res.json({ previewUrl: null, artworkUrl: null });
  } catch (err) {
    console.error('iTunes proxy error', err);
    res.status(500).json({ message: 'iTunes proxy error' });
  }
});

module.exports = router;
