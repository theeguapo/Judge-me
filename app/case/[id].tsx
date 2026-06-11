// =============================================================
// Case Detail — opened when the user taps a past case in the
// history list. Shows the full saved verdict for that case.
// =============================================================
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import Button from '@/components/Button';
import VerdictCard, { ScoreBars } from '@/components/VerdictCard';
import { getCase, type Verdict } from '@/lib/api';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function CaseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const shotRef = useRef<View>(null);

  useEffect(() => {
    if (id) getCase(id).then(setVerdict).catch(() => {});
  }, [id]);

  if (!verdict) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={[TYPE.body, { color: COLORS.textMuted, padding: 20 }]}>Loading case…</Text>
      </SafeAreaView>
    );
  }

  const meta =
    verdict.winner === 'A'
      ? { label: 'SIDE A WINS', color: COLORS.sideA, glow: COLORS.sideAGlow, border: COLORS.sideABorder }
      : verdict.winner === 'B'
        ? { label: 'SIDE B WINS', color: COLORS.sideB, glow: COLORS.sideBGlow, border: COLORS.sideBBorder }
        : { label: "IT'S A TIE", color: COLORS.success, glow: 'rgba(34,197,94,0.15)', border: 'rgba(34,197,94,0.2)' };

  async function share() {
    const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
    await Sharing.shareAsync(uri, { mimeType: 'image/png' });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <Text onPress={() => router.back()} style={[TYPE.body, { color: COLORS.textSecondary }]}>‹ Back</Text>
        <View>
          <Text style={TYPE.display}>Case #{verdict.case_number}</Text>
          <Text style={[TYPE.caption, { marginTop: 4 }]}>
            {verdict.category} · {new Date(verdict.created_at).toLocaleDateString()}
          </Text>
        </View>

        <View style={[styles.winnerPill, { backgroundColor: meta.glow, borderColor: meta.border }]}>
          <Text style={[TYPE.display, { color: meta.color, fontSize: 22 }]}>{meta.label}</Text>
        </View>

        <View style={styles.card}>
          <Text style={[TYPE.body, { lineHeight: 23 }]}>{verdict.full_verdict}</Text>
        </View>

        <View style={styles.card}>
          <Text style={[TYPE.caption, { marginBottom: 12 }]}>Score breakdown</Text>
          <ScoreBars scoreA={verdict.score_a} scoreB={verdict.score_b} />
        </View>

        <VerdictCard ref={shotRef} verdict={verdict} />
        <Button title="Share the verdict" onPress={share} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  winnerPill: {
    alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 10,
    borderRadius: RADIUS.pill, borderWidth: BORDER_WIDTH,
  },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH, borderColor: COLORS.border, padding: 16,
  },
});
