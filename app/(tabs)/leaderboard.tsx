// =============================================================
// Leaderboard — Global / This Week toggle (active tab red).
// Top 3 get trophies; #1 red accent, #2 blue. The current user
// is pinned at the bottom with a red highlight if not in top 10.
// =============================================================
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import LeaderboardRow from '@/components/LeaderboardRow';
import { getLeaderboard, type LeaderboardEntry } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function Leaderboard() {
  const [period, setPeriod] = useState<'global' | 'week'>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myId, setMyId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      supabase.auth.getUser().then(({ data }) => setMyId(data.user?.id ?? null));
      getLeaderboard(period).then(setEntries).catch(() => {});
    }, [period])
  );

  const top = entries.slice(0, 10);
  const myIndex = entries.findIndex((e) => e.user_id === myId);
  const meOutsideTop = myIndex >= 10 ? entries[myIndex] : null;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={{ padding: 20, paddingBottom: 10 }}>
        <Text style={TYPE.display}>Leaderboard</Text>
        <Text style={[TYPE.caption, { marginTop: 4 }]}>Refreshes every 24 hours · min. 3 cases to rank</Text>
        {/* Global / This Week toggle */}
        <View style={styles.toggle}>
          {(['global', 'week'] as const).map((p) => (
            <Pressable key={p} onPress={() => setPeriod(p)} style={[styles.tab, period === p && styles.tabActive]}>
              <Text style={[TYPE.caption, { color: period === p ? '#fff' : COLORS.textSecondary }]}>
                {p === 'global' ? 'Global' : 'This Week'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={top}
        keyExtractor={(e) => e.user_id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item, index }) => (
          <LeaderboardRow entry={item} rank={index + 1} isMe={item.user_id === myId} />
        )}
        ListEmptyComponent={<Text style={[TYPE.body, { color: COLORS.textMuted }]}>No ranked players yet. Settle 3 cases to appear.</Text>}
        ListFooterComponent={
          meOutsideTop ? (
            <View style={{ marginTop: 8 }}>
              <Text style={[TYPE.caption, { marginBottom: 8 }]}>Your rank</Text>
              <LeaderboardRow entry={meOutsideTop} rank={myIndex + 1} isMe />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  toggle: { flexDirection: 'row', gap: 8, marginTop: 14 },
  tab: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.sideA, borderColor: COLORS.sideA },
});
