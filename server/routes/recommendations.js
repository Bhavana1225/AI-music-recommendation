const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const auth = require('../middleware/auth');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

router.post('/', auth, async (req, res) => {
  try {
    const { preferences, emotion, languages } = req.body;

    if (!process.env.GOOGLE_API_KEY) {
      const fallback = generateLocalRecommendations(preferences, emotion, languages);
      return res.json({ recommendations: fallback, source: 'local-fallback' });
    }

    const prompt = `
    Suggest 5 ${preferences} songs.
    Emotion: ${emotion || 'neutral'}
    Languages: ${Array.isArray(languages) ? languages.join(',') : ''}
    
    Include:
    - Song name
    - Artist
    - Language
    
    Give different songs each time.
    `;

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
      const result = await model.generateContent(prompt);

      if (result && result.response) {
        const text = result.response.text();

        // ✅ FIX: convert string → array
        const songs = text.split('\n').filter(line => line.trim() !== '').map(line => {
          const parts = line.replace(/^\d+\.\s*/, '').split('—');
          return {
            title: parts[0]?.trim() || 'Unknown',
            artist: parts[1]?.trim() || 'Unknown'
          };
        });

        return res.json({ recommendations: songs, source: 'google' });
      }
    } catch (err) {
      console.log('AI failed, using fallback');
    }

    const fallback = generateLocalRecommendations(preferences, emotion, languages);
    return res.json({ recommendations: fallback, source: 'local-fallback' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to get recommendations' });
  }
});


// fallback function (UNCHANGED)
function generateLocalRecommendations(preferences, emotion, languages) {
  const catalog = [
    { title: 'Blinding Lights', artist: 'The Weeknd', language: 'english', moods: ['energetic','happy'] },
    { title: 'Levitating', artist: 'Dua Lipa', language: 'english', moods: ['happy','dance'] },
    { title: 'Lose Yourself', artist: 'Eminem', language: 'english', moods: ['intense','energetic'] },
    { title: 'Tum Hi Ho', artist: 'Arijit Singh', language: 'hindi', moods: ['romantic','sad'] },
    { title: 'Butta Bomma', artist: 'Armaan Malik', language: 'telugu', moods: ['happy','dance'] },
    { title: 'Rowdy Baby', artist: 'Dhanush, Dhee', language: 'tamil', moods: ['energetic','dance'] },
    { title: 'Samajavaragamana', artist: 'Sid Sriram', language: 'telugu', moods: ['romantic'] },
    { title: 'Naatu Naatu', artist: 'Rahul Sipligunj', language: 'telugu', moods: ['energetic'] },
    { title: 'Kesariya', artist: 'Arijit Singh', language: 'hindi', moods: ['romantic'] },
    { title: 'Shape of You', artist: 'Ed Sheeran', language: 'english', moods: ['happy'] }
  ];

  const prefs = (preferences || '').toLowerCase();
  const langSet = Array.isArray(languages)
    ? new Set(languages.map(l => l.toLowerCase()))
    : null;

  const ranked = catalog.map(item => {
    let score = 0;

    if (prefs.includes(item.language)) score += 3;

    if (emotion && item.moods.includes(emotion.toLowerCase())) score += 3;

    if (langSet) {
      if (langSet.has(item.language)) score += 4;

      if (langSet.has('south') &&
        ['telugu','tamil','kannada','malayalam'].includes(item.language)) {
        score += 4;
      }
    }

    return { item, score };
  });

  const shuffled = ranked.sort(() => 0.5 - Math.random());

  const picked = shuffled.slice(0, 5).map(r => ({
    title: r.item.title,
    artist: r.item.artist,
    language: r.item.language
  }));

  return picked;
}

module.exports = router;