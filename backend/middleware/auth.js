// =============================================================
// Auth middleware — checks the "Authorization: Bearer <token>"
// header the app sends, asks Supabase who the token belongs to,
// and attaches that user to the request. Requests without a
// valid login are rejected.
// =============================================================
const { createClient } = require('@supabase/supabase-js');

// Service-role client: full database access, backend only.
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not logged in' });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: 'Invalid session' });

  req.user = data.user;       // the logged-in user
  req.supabase = supabase;    // database client for the route to use
  next();
}

module.exports = { requireAuth, supabase };
