// =============================================================
// Verdict screen — the dramatic courtroom ruling moment.
// Winner pill, full reasoning, what each side did right,
// score bars, share-as-image, ad banner, and "Start New Case".
// =============================================================
import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import Button from '@/components/Button';
import AdBanner from '@/components/AdBanner';
import VerdictCard, { ScoreBars } from '@/components/VerdictCard';
import { useCaseDraft } from '@/lib/caseDraft';
import { getProfile } from '@/lib/api';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function VerdictScreen() {
  const router = useRouter();
  const { verdict, reset } = useCaseDraft();
  const [isAdFree, setIsAdFree] = useState(true); // assume ad-free until checked
  const shotRef = useRef<View>(null);
  const reveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getProfile().then((p) => setIsAdFree(p.is_ad_free)).catch(() => setIsAdFree(false));
    // Dramatic reveal: winner pill scales in
    Animated.spring(reveal, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
  }, []);

  if (!verdict) return null;

  const meta =
    verdict.winner === 'A'
      ? { label: 'SIDE A WINS', color: COLORS.sideA, glow: COLORS.sideAGlow, border: COLORS.sideABorder }
      : verdict.winner === 'B'
        ? { label: 'SIDE B WINS', color: COLORS.sideB, glow: COLORS.sideBGlow, border: COLORS.sideBBorder }
        : { label: "IT'S A TIE", color: COLORS.success, glow: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.2)' };

  async function share() {
    // Screenshot the shareable card and open the system share sheet
    // (Instagram / TikTok / Twitter / iMessage all appear there).
    const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
    await Sharing.shareAsync(uri, { mimeType: 'image/png' });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <Text style={[TYPE.display, { textAlign: 'center', letterSpacing: 2 }]}>THE VERDICT</Text>

        {/* Winner pill with glow, springing in */}
        <Animated.View
          style={[
            styles.winnerPill,
            { backgroundColor: meta.glow, borderColor: meta.border, transform: [{ scale: reveal }] },
          ]}
        >
          <Text style={[TYPE.display, { color: meta.color, fontSize: 26 }]}>{meta.label}</Text>
        </Animated.View>

        {/* Full verdict reasoning */}
        <View style={styles.card}>
          <Text style={[TYPE.body, { lineHeight: 23 }]}>{verdict.full_verdict}</Text>
        </View>

        {/* What Side A did right — red dots */}
        <BulletBlock title="What Side A did right" points={verdict.side_a_rights} dotColor={COLORS.sideA} />
        {/* What Side B did right — blue dots */}
        <BulletBlock title="What Side B did right" points={verdict.side_b_rights} dotColor={COLORS.sideB} />
        {/* Improvements — neutral white */}
        <BulletBlock title="What both sides could improve" points={verdict.improvements} dotColor={COLORS.text} />

        {/* Score breakdown */}
        <View style={styles.card}>
          <Text style={[TYPE.caption, { marginBottom: 12 }]}>Score breakdown</Text>
          <ScoreBars scoreA={verdict.score_a} scoreB={verdict.score_b} />
        </View>

        {/* The shareable image card (this exact view is captured) */}
        <VerdictCard ref={shotRef} verdict={verdict} />

        <Button title="Share the verdict" onPress={share} />
        <Button
          title="Start New Case"
          variant="surface"
          onPress={() => {
            reset();
            router.replace('/new-case/step1');
          }}
        />
        <Button title="Back to Home" variant="surface" onPress={() => { reset(); router.replace('/(tabs)/home'); }} />

        <AdBanner isAdFree={isAdFree} />
      </ScrollView>
    </SafeAreaView>
  );
}

function BulletBlock({ title, points, dotColor }: { title: string; points: string[]; dotColor: string }) {
  if (!points?.length) return null;
  return (
    <View style={styles.card}>
      <Text style={[TYPE.caption, { marginBottom: 10 }]}>{title}</Text>
      {points.map((p, i) => (
        <View key={i} style={styles.bulletRow}>
          <View style={[styles.bulletDot, { backgroundColor: dotColor }]} />
          <Text style={[TYPE.body, { flex: 1, color: COLORS.textSecondary }]}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  winnerPill: {
    alignSelf: 'center', paddingHorizontal: 28, paddingVertical: 12,
    borderRadius: RADIUS.pill, borderWidth: BORDER_WIDTH,
  },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH, borderColor: COLORS.border, padding: 16,
  },
  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 8 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
});
