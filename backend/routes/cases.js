// =============================================================
// Cases routes:
//   POST /api/cases      → submit a new case, get the verdict
//   GET  /api/cases      → list the user's case history
//   GET  /api/cases/:id  → one full case + verdict
// =============================================================
const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { judgeCase } = require('../services/judge');

const router = express.Router();
router.use(requireAuth);

const MAX_CHARS = 1000;

// Submit a new case to the judge.
router.post('/', async (req, res) => {
  try {
    const { category, side_a_text, side_b_text } = req.body;

    // Validate input before spending an API call.
    if (!side_a_text || !side_b_text) {
      return res.status(400).json({ error: 'Both sides are required' });
    }
    if (side_a_text.length > MAX_CHARS || side_b_text.length > MAX_CHARS) {
      return res.status(400).json({ error: `Each side is limited to ${MAX_CHARS} characters` });
    }

    // 1) Ask the AI judge for a verdict.
    const v = await judgeCase(category || 'Other', side_a_text, side_b_text);

    // 2) Save the case. case_number is set automatically by a
    //    database trigger (each user's personal #1, #2, #3...).
    const { data, error } = await req.supabase
      .from('cases')
      .insert({
        user_id: req.user.id,
        category: category || 'Other',
        side_a_text,
        side_b_text,
        winner: v.winner,
        verdict_summary: v.verdict_summary,
        full_verdict: v.full_verdict,
        side_a_rights: v.side_a_rights,
        side_b_rights: v.side_b_rights,
        improvements: v.improvements,
        score_a: v.score_a,
        score_b: v.score_b,
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (e) {
    console.error('POST /cases failed:', e.message);
    res.status(500).json({ error: 'The judge could not reach a verdict. Try again.' });
  }
});

// List the user's cases, newest first.
router.get('/', async (req, res) => {
  const { data, error } = await req.supabase
    .from('cases')
    .select('id, case_number, category, winner, created_at')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// One full case (only if it belongs to the requester).
router.get('/:id', async (req, res) => {
  const { data, error } = await req.supabase
    .from('cases')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .single();

  if (error || !data) return res.status(404).json({ error: 'Case not found' });
  res.json(data);
});

module.exports = router;
