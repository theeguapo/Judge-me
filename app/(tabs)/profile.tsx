// =============================================================
// Profile — avatar, stats, win-rate ring, the $4.99 Remove Ads
// purchase (or the Ad-Free badge once owned), and settings.
// =============================================================
import React, { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Button from '@/components/Button';
import WinRateChart from '@/components/WinRateChart';
import { getProfile, type ProfileStats } from '@/lib/api';
import { buyAdFree, restorePurchases } from '@/lib/revenuecat';
import { supabase } from '@/lib/supabase';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function Profile() {
  const [profile, setProfile] = useState<ProfileStats | null>(null);
  const [buying, setBuying] = useState(false);

  const refresh = useCallback(() => { getProfile().then(setProfile).catch(() => {}); }, []);
  useFocusEffect(refresh);

  async function purchase() {
    setBuying(true);
    try {
      const ok = await buyAdFree();
      if (ok) {
        Alert.alert('Welcome to the ad-free life ✓');
        refresh();
      }
    } catch (e: any) {
      Alert.alert('Purchase failed', e.message);
    } finally {
      setBuying(false);
    }
  }

  const memberSince = profile ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';

  const SETTINGS: { label: string; onPress: () => void }[] = [
    { label: 'Edit Profile', onPress: () => Alert.alert('Edit Profile', 'Coming soon') },
    { label: 'Notifications', onPress: () => Alert.alert('Notifications', 'Coming soon') },
    { label: 'Privacy Policy', onPress: () => Linking.openURL('https://judgeme.app/privacy') },
    { label: 'Terms', onPress: () => Linking.openURL('https://judgeme.app/terms') },
    { label: 'Restore Purchases', onPress: () => restorePurchases().then(refresh) },
    { label: 'Log Out', onPress: () => supabase.auth.signOut() },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Avatar + identity */}
        <View style={{ alignItems: 'center', gap: 8 }}>
          <View style={styles.avatar}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 32 }}>
              {profile?.username?.[0]?.toUpperCase() || '·'}
            </Text>
          </View>
          <Text style={TYPE.heading}>{profile?.username || '—'}</Text>
          <Text style={TYPE.caption}>Member since {memberSince}</Text>
          {profile?.is_ad_free && (
            <View style={styles.adFreeBadge}>
              <Text style={[TYPE.caption, { color: COLORS.sideA }]}>Ad-Free Member ✓</Text>
            </View>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <Stat label="Total cases" value={String(profile?.total_cases ?? 0)} />
          <Stat label="Wins" value={String(profile?.wins ?? 0)} />
          <Stat label="Win rate" value={`${Math.round(profile?.win_rate ?? 0)}%`} accent />
        </View>

        {/* Circular win rate chart */}
        <View style={[styles.card, { alignItems: 'center' }]}>
          <WinRateChart winRate={profile?.win_rate ?? 0} size={130} label="win rate" />
        </View>

        {/* Remove Ads — hidden once purchased */}
        {!profile?.is_ad_free && (
          <Button title="Remove Ads — $4.99" variant="redOutline" onPress={purchase} loading={buying} />
        )}

        {/* Settings list */}
        <View style={styles.card}>
          {SETTINGS.map((s, i) => (
            <Pressable key={s.label} onPress={s.onPress} style={[styles.settingRow, i > 0 && styles.settingDivider]}>
              <Text style={[TYPE.body, s.label === 'Log Out' && { color: COLORS.sideA }]}>{s.label}</Text>
              <Text style={{ color: COLORS.textMuted }}>›</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[TYPE.heading, accent && { color: COLORS.sideA }]}>{value}</Text>
      <Text style={TYPE.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: COLORS.sideA, alignItems: 'center', justifyContent: 'center' },
  adFreeBadge: {
    backgroundColor: COLORS.sideAGlow, borderColor: COLORS.sideABorder, borderWidth: BORDER_WIDTH,
    borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 5,
  },
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1, alignItems: 'center', gap: 2, padding: 14,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.card, borderWidth: BORDER_WIDTH, borderColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH, borderColor: COLORS.border, padding: 16,
  },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 },
  settingDivider: { borderTopWidth: BORDER_WIDTH, borderTopColor: COLORS.border },
});
