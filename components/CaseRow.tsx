// =============================================================
// CaseRow — one row in the case history list.
// Shows case number, category, date, outcome badge, and arrow.
// Outcome colors: WON = red, LOST = blue, TIED = green.
// =============================================================
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE, outcomeColor } from '@/constants/theme';
import type { CaseRowData } from '@/lib/api';

// The user always submits Side A, so winner A = they WON,
// winner B = they LOST, TIE = TIED.
export function outcomeOf(winner: 'A' | 'B' | 'TIE'): 'WON' | 'LOST' | 'TIED' {
  if (winner === 'A') return 'WON';
  if (winner === 'B') return 'LOST';
  return 'TIED';
}

export default function CaseRow({ item, onPress }: { item: CaseRowData; onPress: () => void }) {
  const outcome = outcomeOf(item.winner);
  const color = outcomeColor(outcome);
  const date = new Date(item.created_at).toLocaleDateString();

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={TYPE.body}>Case #{item.case_number}</Text>
        <Text style={[TYPE.caption, { marginTop: 2 }]}>{item.category} · {date}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: `${color}26`, borderColor: `${color}33` }]}>
        <Text style={[TYPE.caption, { color }]}>{outcome}</Text>
      </View>
      <Text style={{ color: COLORS.textMuted, marginLeft: 10, fontSize: 18 }}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: BORDER_WIDTH,
  },
});
