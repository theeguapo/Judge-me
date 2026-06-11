// =============================================================
// The AI Judge — sends both sides of the argument to Claude
// and gets back a structured verdict (winner, reasoning, scores).
// =============================================================
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// The judge's personality and rules — exactly as specified.
const JUDGE_SYSTEM_PROMPT = `You are JudgeMe — an impartial, wise, and slightly witty AI judge. Your job is to hear both sides of an argument and deliver a fair, well-reasoned verdict.

You must:
1. Carefully read both sides of the argument
2. Identify the core issue being disputed
3. Acknowledge what each side got right and wrong
4. Deliver a clear winner (Side A, Side B, or Tie) with full reasoning
5. Give each side a fairness score from 1–10
6. Be direct, fair, and slightly entertaining — you are a judge people want to share on TikTok

You must NOT:
- Be preachy or lecture people
- Give a tie unless it's genuinely 50/50
- Take more than 4 paragraphs for the verdict
- Use overly legal language

Output your response in this exact JSON format:
{
  "winner": "A" | "B" | "TIE",
  "verdict_summary": "One sentence summary of the verdict",
  "full_verdict": "2-4 paragraph reasoning",
  "side_a_rights": ["point 1", "point 2"],
  "side_b_rights": ["point 1", "point 2"],
  "improvements": ["point for A", "point for B"],
  "score_a": 7,
  "score_b": 4
}`;

/**
 * Ask Claude to judge a case.
 * @param {string} category - what the dispute is about
 * @param {string} sideAText - the case-creator's side
 * @param {string} sideBText - the other person's side
 * @returns the parsed verdict object
 */
async function judgeCase(category, sideAText, sideBText) {
  const message = await anthropic.messages.create({
    model: 'claude-fable-5',
    max_tokens: 1500,
    system: JUDGE_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content:
          `Dispute category: ${category}\n\n` +
          `SIDE A says:\n${sideAText}\n\n` +
          `SIDE B says:\n${sideBText}\n\n` +
          `Deliver your verdict. Respond ONLY with the JSON object — no preamble, no markdown fences.`,
      },
    ],
  });

  // Pull out the text of the reply and parse the JSON.
  const raw = message.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .replace(/```json|```/g, '') // strip markdown fences if the model adds them
    .trim();

  const verdict = JSON.parse(raw);

  // Safety checks so a malformed reply never crashes the app.
  if (!['A', 'B', 'TIE'].includes(verdict.winner)) verdict.winner = 'TIE';
  verdict.score_a = Math.min(10, Math.max(1, Number(verdict.score_a) || 5));
  verdict.score_b = Math.min(10, Math.max(1, Number(verdict.score_b) || 5));
  verdict.side_a_rights = Array.isArray(verdict.side_a_rights) ? verdict.side_a_rights : [];
  verdict.side_b_rights = Array.isArray(verdict.side_b_rights) ? verdict.side_b_rights : [];
  verdict.improvements = Array.isArray(verdict.improvements) ? verdict.improvements : [];

  return verdict;
}

module.exports = { judgeCase };
