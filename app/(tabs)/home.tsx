// =============================================================
// Home screen — the hub. Big "Start a New Case" card with red
// glow, the win-rate ring, the last 3 cases, and an ad banner.
// =============================================================
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import Button from '@/components/Button';
import WinRateChart from '@/components/WinRateChart';
import CaseRow from '@/components/CaseRow';
import AdBanner from '@/components/AdBanner';
import { getCases, getProfile, type CaseRowData, type ProfileStats } from '@/lib/api';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function Home() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileStats | null>(null);
  const [recent, setRecent] = useState<CaseRowData[]>([]);

  // Refresh stats every time the user lands on this tab.
  useFocusEffect(
    useCallback(() => {
      getProfile().then(setProfile).catch(() => {});
      getCases().then((c) => setRecent(c.slice(0, 3))).catch(() => {});
    }, [])
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        {/* Header: app name + avatar initial circle */}
        <View style={styles.header}>
          <Text style={TYPE.display}>JudgeMe ⚖️</Text>
          <View style={styles.avatar}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>
              {profile?.username?.[0]?.toUpperCase() || '·'}
            </Text>
          </View>
        </View>

        {/* Start a New Case — the main CTA with subtle red glow */}
        <View style={styles.ctaCard}>
          <View style={styles.ctaGlow} />
          <Text style={TYPE.heading}>Got a dispute?</Text>
          <Text style={[TYPE.body, { color: COLORS.textSecondary, marginBottom: 16 }]}>
            Two sides go in. One verdict comes out.
          </Text>
          <Button title="Start a New Case" onPress={() => router.push('/new-case/step1')} />
        </View>

        {/* Win rate widget */}
        <View style={styles.winCard}>
          <WinRateChart winRate={profile?.win_rate ?? 0} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={TYPE.heading}>Your record</Text>
            <Text style={[TYPE.body, { color: COLORS.textSecondary }]}>
              You've won {Math.round(profile?.win_rate ?? 0)}% of your cases
            </Text>
            <Text style={[TYPE.caption, { marginTop: 6 }]}>
              {profile?.wins ?? 0} wins · {profile?.total_cases ?? 0} cases
            </Text>
          </View>
        </View>

        {/* Recent cases */}
        <Text style={[TYPE.caption, { marginBottom: 10 }]}>Recent cases</Text>
        {recent.length === 0 ? (
          <Text style={[TYPE.body, { color: COLORS.textMuted, marginBottom: 16 }]}>
            No cases yet. Start one and let the judge decide.
          </Text>
        ) : (
          recent.map((c) => <CaseRow key={c.id} item={c} onPress={() => router.push(`/case/${c.id}`)} />)
        )}

        <AdBanner isAdFree={profile?.is_ad_free ?? false} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  body: { padding: 20, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.sideA, alignItems: 'center', justifyContent: 'center' },
  ctaCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 20,
    overflow: 'hidden',
  },
  ctaGlow: {
    position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80,
    backgroundColor: COLORS.sideAGlow,
  },
  winCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 20,
  },
});
