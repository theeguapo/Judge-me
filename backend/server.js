// =============================================================
// JudgeMe backend — Node.js + Express.
// This server is the only thing that talks to the Claude API,
// so the API key never ships inside the mobile app.
// Deployed on Railway.
// =============================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const casesRouter = require('./routes/cases');
const leaderboardRouter = require('./routes/leaderboard');
const profileRouter = require('./routes/profile');
const transcribeRouter = require('./routes/transcribe');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Simple health check so Railway knows the server is alive.
app.get('/', (_req, res) => res.json({ ok: true, app: 'JudgeMe API' }));

app.use('/api/cases', casesRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api', profileRouter);       // /api/profile, /api/purchase/confirm
app.use('/api/transcribe', transcribeRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`JudgeMe API listening on :${PORT}`));
