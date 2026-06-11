// =============================================================
// Case History — every past case, newest first, with filter
// tabs: All | Won | Lost | Tied. Active filter tab is red.
// =============================================================
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import CaseRow, { outcomeOf } from '@/components/CaseRow';
import { getCases, type CaseRowData } from '@/lib/api';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

const FILTERS = ['All', 'Won', 'Lost', 'Tied'] as const;

export default function Cases() {
  const router = useRouter();
  const [cases, setCases] = useState<CaseRowData[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  useFocusEffect(useCallback(() => { getCases().then(setCases).catch(() => {}); }, []));

  const visible = cases.filter((c) => {
    if (filter === 'All') return true;
    return outcomeOf(c.winner) === filter.toUpperCase();
  });

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={{ padding: 20, paddingBottom: 10 }}>
        <Text style={TYPE.display}>Case History</Text>
        {/* Filter tabs */}
        <View style={styles.tabs}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.tab, filter === f && styles.tabActive]}
            >
              <Text style={[TYPE.caption, { color: filter === f ? '#fff' : COLORS.textSecondary }]}>{f}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={visible}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => <CaseRow item={item} onPress={() => router.push(`/case/${item.id}`)} />}
        ListEmptyComponent={
          <Text style={[TYPE.body, { color: COLORS.textMuted }]}>Nothing here yet.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 14 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.sideA, borderColor: COLORS.sideA },
});
