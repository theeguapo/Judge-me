// =============================================================
// Leaderboard route:
//   GET /api/leaderboard?period=global|week
// Reads from the leaderboard views in Supabase (see schema.sql).
// Ties count as 0.5 wins; minimum 3 cases to appear.
// =============================================================
const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const period = req.query.period === 'week' ? 'leaderboard_week' : 'leaderboard';

  const { data, error } = await req.supabase
    .from(period)
    .select('*')
    .order('win_rate', { ascending: false })
    .order('total_cases', { ascending: false })
    .limit(100);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = router;
