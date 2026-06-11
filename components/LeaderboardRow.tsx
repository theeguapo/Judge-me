// =============================================================
// LeaderboardRow — one ranked row on the leaderboard.
// #1 gets the red accent, #2 gets blue, everyone else neutral.
// =============================================================
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';
import type { LeaderboardEntry } from '@/lib/api';

const TROPHIES = ['🥇', '🥈', '🥉'];

export default function LeaderboardRow({
  entry, rank, isMe = false,
}: { entry: LeaderboardEntry; rank: number; isMe?: boolean }) {
  // Rank accent: #1 red, #2 blue, rest neutral.
  const accent = rank === 1 ? COLORS.sideA : rank === 2 ? COLORS.sideB : COLORS.textSecondary;

  return (
    <View style={[styles.row, isMe && { borderColor: COLORS.sideABorder, backgroundColor: COLORS.sideAGlow }]}>
      <Text style={[styles.rank, { color: accent }]}>{rank <= 3 ? TROPHIES[rank - 1] : rank}</Text>
      {/* Avatar = colored initial circle */}
      <View style={[styles.avatar, { backgroundColor: entry.avatar_color || COLORS.sideA }]}>
        <Text style={styles.avatarText}>{entry.username?.[0]?.toUpperCase() || '?'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={TYPE.body}>{entry.username}{isMe ? ' (you)' : ''}</Text>
        <Text style={TYPE.caption}>{entry.total_cases} cases</Text>
      </View>
      <Text style={[TYPE.heading, { color: accent }]}>{Math.round(entry.win_rate)}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
  },
  rank: { width: 30, textAlign: 'center', fontSize: 15, fontWeight: '600' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700' },
});
