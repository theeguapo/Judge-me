// =============================================================
// JudgeMe Design System
// Every screen pulls its colors, fonts, and shapes from here.
// RULE: Red is ALWAYS Side A. Blue is ALWAYS Side B. Never swap.
// =============================================================

export const COLORS = {
  // Backgrounds
  bg: '#0D0D0F',          // near-black base background
  surface: '#141416',     // dark card background
  border: '#222222',      // subtle dark border

  // Side A — always RED
  sideA: '#EF4444',
  sideAGlow: 'rgba(239,68,68,0.15)',
  sideABorder: 'rgba(239,68,68,0.2)',

  // Side B — always BLUE
  sideB: '#3B82F6',
  sideBGlow: 'rgba(59,130,246,0.15)',
  sideBBorder: 'rgba(59,130,246,0.2)',

  // Text
  text: '#FFFFFF',        // primary
  textSecondary: '#888888',
  textMuted: '#555555',

  // Tie / success
  success: '#22C55E',
};

export const TYPE = {
  display: { fontSize: 28, fontWeight: '700' as const, color: COLORS.text },
  heading: { fontSize: 20, fontWeight: '600' as const, color: COLORS.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: COLORS.text },
  caption: {
    fontSize: 11,
    fontWeight: '400' as const,
    letterSpacing: 1.1, // ~0.1em uppercase label spacing
    textTransform: 'uppercase' as const,
    color: COLORS.textSecondary,
  },
};

export const RADIUS = {
  card: 14,       // standard cards
  cardLarge: 20,  // large cards
  button: 24,     // buttons
  pill: 50,       // pills / badges
};

// All borders in the app are hairline-thin and dark — never bright or thick.
export const BORDER_WIDTH = 0.5;

export const CATEGORIES = ['Relationship', 'Friends', 'Money', 'Work', 'Other'];

// Helper: pick the right color for a case outcome badge.
// WON = red, LOST = blue, TIED = green (per the design system).
export function outcomeColor(outcome: 'WON' | 'LOST' | 'TIED') {
  if (outcome === 'WON') return COLORS.sideA;
  if (outcome === 'LOST') return COLORS.sideB;
  return COLORS.success;
}
