// =============================================================
// VerdictCard — the shareable verdict image.
// This view is captured with react-native-view-shot and shared
// to Instagram / TikTok / Twitter / iMessage as a PNG.
// =============================================================
import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';
import type { Verdict } from '@/lib/api';

function winnerMeta(winner: 'A' | 'B' | 'TIE') {
  if (winner === 'A') return { label: 'SIDE A WINS', color: COLORS.sideA, glow: COLORS.sideAGlow, border: COLORS.sideABorder };
  if (winner === 'B') return { label: 'SIDE B WINS', color: COLORS.sideB, glow: COLORS.sideBGlow, border: COLORS.sideBBorder };
  return { label: "IT'S A TIE", color: COLORS.success, glow: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.2)' };
}

// Small score bar used inside the card and on the verdict screen.
export function ScoreBars({ scoreA, scoreB }: { scoreA: number; scoreB: number }) {
  return (
    <View style={{ gap: 8 }}>
      <Bar label="Side A" score={scoreA} color={COLORS.sideA} />
      <Bar label="Side B" score={scoreB} color={COLORS.sideB} />
    </View>
  );
}

function Bar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={[TYPE.caption, { width: 48, color }]}>{label}</Text>
      <View style={barStyles.track}>
        <View style={[barStyles.fill, { width: `${(score / 10) * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={[TYPE.body, { width: 20, textAlign: 'right', color }]}>{score}</Text>
    </View>
  );
}

const barStyles = StyleSheet.create({
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: COLORS.border, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});

// forwardRef so the parent screen can screenshot this exact view.
const VerdictCard = forwardRef<View, { verdict: Verdict }>(({ verdict }, ref) => {
  const meta = winnerMeta(verdict.winner);
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <Text style={[TYPE.heading, { textAlign: 'center' }]}>JudgeMe ⚖️</Text>
      <Text style={[TYPE.caption, { textAlign: 'center', marginTop: 4 }]}>{verdict.category} dispute</Text>

      <View style={[styles.winnerPill, { backgroundColor: meta.glow, borderColor: meta.border }]}>
        <Text style={[TYPE.display, { color: meta.color, fontSize: 24 }]}>{meta.label}</Text>
      </View>

      <Text style={[TYPE.body, { color: COLORS.textSecondary, textAlign: 'center' }]} numberOfLines={3}>
        {verdict.verdict_summary}
      </Text>

      <ScoreBars scoreA={verdict.score_a} scoreB={verdict.score_b} />

      <Text style={[TYPE.caption, { color: COLORS.textMuted, textAlign: 'center', marginTop: 4 }]}>judgeme.app</Text>
    </View>
  );
});

export default VerdictCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 24,
    gap: 16,
  },
  winnerPill: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 50,
    borderWidth: BORDER_WIDTH,
  },
});
