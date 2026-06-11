// =============================================================
// Profile routes:
//   GET  /api/profile          → the user's stats + ad-free flag
//   POST /api/purchase/confirm → mark the user as ad-free after
//                                RevenueCat verifies the payment
// =============================================================
const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/profile', async (req, res) => {
  // Basic profile row
  const { data: user, error: uErr } = await req.supabase
    .from('users')
    .select('username, created_at, is_ad_free')
    .eq('id', req.user.id)
    .single();
  if (uErr) return res.status(500).json({ error: uErr.message });

  // Stats: only cases the user initiated count (they're always Side A).
  const { data: cases, error: cErr } = await req.supabase
    .from('cases')
    .select('winner')
    .eq('user_id', req.user.id);
  if (cErr) return res.status(500).json({ error: cErr.message });

  const total = cases.length;
  // Ties count as half a win.
  const wins = cases.filter((c) => c.winner === 'A').length;
  const effective = wins + cases.filter((c) => c.winner === 'TIE').length * 0.5;
  const winRate = total > 0 ? (effective / total) * 100 : 0;

  res.json({
    username: user.username,
    created_at: user.created_at,
    is_ad_free: user.is_ad_free,
    total_cases: total,
    wins,
    win_rate: winRate,
  });
});

router.post('/purchase/confirm', async (req, res) => {
  // The app only calls this AFTER RevenueCat confirmed the purchase
  // (RevenueCat validates the App Store / Play Store receipt).
  const { error } = await req.supabase
    .from('users')
    .update({ is_ad_free: true })
    .eq('id', req.user.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

module.exports = router;
