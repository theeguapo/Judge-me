// =============================================================
// Verdict Loading — bouncing gavel with red glow, red & blue
// pulsing orbs, rotating "deliberating" phrases, and a red
// progress bar while the backend asks Claude for the verdict.
// =============================================================
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCaseDraft } from '@/lib/caseDraft';
import { submitCase } from '@/lib/api';
import { COLORS, TYPE } from '@/constants/theme';

const PHRASES = [
  'Reviewing the evidence...',
  'Weighing both sides...',
  'The judge is deliberating...',
  'Almost ready...',
];

export default function Loading() {
  const router = useRouter();
  const { category, sideAText, sideBText, setVerdict } = useCaseDraft();
  const [phrase, setPhrase] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const bounce = useRef(new Animated.Value(0)).current;
  const orbs = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Gavel bounce
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 450, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
    // Red & blue orbs pulsing
    Animated.loop(
      Animated.sequence([
        Animated.timing(orbs, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(orbs, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    // Progress bar fills over ~5s (matches the 3–6s API call)
    Animated.timing(progress, { toValue: 1, duration: 5000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();

    // Rotate the deliberation phrases
    const t = setInterval(() => setPhrase((p) => (p + 1) % PHRASES.length), 1500);

    // Fire the real API call. When the verdict comes back, navigate.
    submitCase({ category, side_a_text: sideAText, side_b_text: sideBText })
      .then((v) => {
        setVerdict(v);
        router.replace('/new-case/verdict');
      })
      .catch((e) => setError(e.message || 'The judge stepped out. Try again.'));

    return () => clearInterval(t);
  }, []);

  const gavelY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const orbScale = orbs.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const orbOpacity = orbs.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });
  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['4%', '96%'] });

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        {/* Red & blue orbs on either side */}
        <View style={styles.orbRow}>
          <Animated.View style={[styles.orb, { backgroundColor: COLORS.sideAGlow, transform: [{ scale: orbScale }], opacity: orbOpacity }]} />
          {/* Gavel with red glow */}
          <View style={styles.gavelWrap}>
            <View style={styles.gavelGlow} />
            <Animated.Text style={[styles.gavel, { transform: [{ translateY: gavelY }] }]}>🔨</Animated.Text>
          </View>
          <Animated.View style={[styles.orb, { backgroundColor: COLORS.sideBGlow, transform: [{ scale: orbScale }], opacity: orbOpacity }]} />
        </View>

        <Text style={[TYPE.heading, { marginTop: 28 }]}>{error ?? PHRASES[phrase]}</Text>

        {/* Red progress bar on dark track */}
        {!error && (
          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width: barWidth }]} />
          </View>
        )}

        {error && (
          <Text onPress={() => router.back()} style={[TYPE.body, { color: COLORS.sideA, marginTop: 16 }]}>
            ‹ Go back and try again
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  orbRow: { flexDirection: 'row', alignItems: 'center', gap: 28 },
  orb: { width: 56, height: 56, borderRadius: 28 },
  gavelWrap: { alignItems: 'center', justifyContent: 'center' },
  gavelGlow: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: COLORS.sideAGlow },
  gavel: { fontSize: 56 },
  track: { width: '80%', height: 6, borderRadius: 3, backgroundColor: COLORS.border, marginTop: 24, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: COLORS.sideA },
});
