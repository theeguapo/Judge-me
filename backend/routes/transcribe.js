// =============================================================
// Transcription route:
//   POST /api/transcribe (multipart audio file)
// Turns a voice recording into text using OpenAI's Whisper API.
// If no OPENAI_API_KEY is set, returns a friendly error so the
// app falls back to typing.
// =============================================================
const express = require('express');
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
// Keep recordings in memory, max 10 MB.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/', requireAuth, upload.single('audio'), async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'Voice transcription is not configured' });
    }
    if (!req.file) return res.status(400).json({ error: 'No audio file received' });

    // Send the audio file to Whisper.
    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), 'recording.m4a');
    form.append('model', 'whisper-1');

    const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
    });
    if (!r.ok) throw new Error(`Whisper returned ${r.status}`);
    const json = await r.json();

    res.json({ text: json.text || '' });
  } catch (e) {
    console.error('Transcription failed:', e.message);
    res.status(500).json({ error: 'Transcription failed' });
  }
});

module.exports = router;
