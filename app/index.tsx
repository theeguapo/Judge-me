// =============================================================
// Onboarding — 3 swipeable slides introducing the app, with red
// progress dots and a red "Get Started" button into Sign Up.
// =============================================================
import React, { useRef, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '@/components/Button';
import { COLORS, TYPE } from '@/constants/theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '⚖️',
    glow: COLORS.sideAGlow,
    title: "Finally. An argument settler that's actually fair.",
    sub: 'Red vs blue. Two sides. One impartial judge.',
  },
  {
    emoji: '🗣️',
    glow: COLORS.sideBGlow,
    title: 'Tell your side. Let them tell theirs. AI decides.',
    sub: 'Type it or speak it — the judge hears everything.',
  },
  {
    emoji: '🏆',
    glow: COLORS.sideAGlow,
    title: 'Track your wins. Climb the leaderboard.',
    sub: 'Every verdict counts toward your win rate.',
  },
];

export default function Onboarding() {
  const [page, setPage] = useState(0);
  const router = useRouter();
  const listRef = useRef<FlatList>(null);

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            {/* Illustration: emoji inside a glowing circle */}
            <View style={[styles.illustration, { backgroundColor: item.glow }]}>
              <Text style={{ fontSize: 64 }}>{item.emoji}</Text>
            </View>
            <Text style={[TYPE.display, styles.title]}>{item.title}</Text>
            <Text style={[TYPE.body, styles.sub]}>{item.sub}</Text>
          </View>
        )}
      />

      {/* Red progress dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === page ? styles.dotActive : null]} />
        ))}
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
        <Button
          title={page === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          onPress={() => {
            if (page === SLIDES.length - 1) router.push('/auth');
            else listRef.current?.scrollToIndex({ index: page + 1 });
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 16 },
  illustration: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { textAlign: 'center' },
  sub: { color: COLORS.textSecondary, textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.sideA, width: 20 },
});
