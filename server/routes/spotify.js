const express = require('express');
const router = express.Router();

// Simple in-memory token cache
let tokenCache = {
  token: null,
  expiresAt: 0
};

async function doFetch(url, opts) {
  if (typeof fetch === 'function') return fetch(url, opts);
  const { default: nodeFetch } = await import('node-fetch');
  return nodeFetch(url, opts);
}

async function getSpotifyToken() {
  const now = Date.now();
  if (tokenCache.token && tokenCache.expiresAt > now + 5000) return tokenCache.token;

  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Missing Spotify credentials');

  const creds = Buffer.from(`${id}:${secret}`).toString('base64');

  const res = await doFetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) throw new Error('Spotify token request failed');
  const j = await res.json();
  tokenCache.token = j.access_token;
  tokenCache.expiresAt = Date.now() + (j.expires_in || 3600) * 1000;
  return tokenCache.token;
}

// GET /search?term=...
router.get('/search', async (req, res) => {
  try {
    const term = req.query.term;
    if (!term) return res.status(400).json({ message: 'term query required' });

    let token;
    try {
      token = await getSpotifyToken();
    } catch (e) {
      console.warn('Spotify token not available:', e.message);
      return res.status(502).json({ message: 'Spotify credentials not configured' });
    }

    const q = encodeURIComponent(term);
    const url = `https://api.spotify.com/v1/search?q=${q}&type=track&limit=1`;
    const r = await doFetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return res.status(502).json({ message: 'Spotify search failed' });
    const data = await r.json();
    const track = data.tracks && data.tracks.items && data.tracks.items[0];
    if (track) {
      return res.json({
        previewUrl: track.preview_url || null,
        artworkUrl: track.album?.images?.[0]?.url || null,
        spotifyUrl: track.external_urls?.spotify || null,
        raw: track
      });
    }

    return res.json({ previewUrl: null, artworkUrl: null });
  } catch (err) {
    console.error('Spotify proxy error', err);
    res.status(500).json({ message: 'Spotify proxy error' });
  }
});

module.exports = router;
