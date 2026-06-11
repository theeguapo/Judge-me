// =============================================================
// New Case — Step 1: YOUR SIDE (red).
// Type or speak your side, pick a category, hit Next.
// =============================================================
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import VSArena from '@/components/VSArena';
import VoiceInput from '@/components/VoiceInput';
import Button from '@/components/Button';
import { useCaseDraft } from '@/lib/caseDraft';
import { CATEGORIES, COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

const MAX = 1000; // character limit per side

export default function Step1() {
  const router = useRouter();
  const { sideAText, setSideAText, category, setCategory } = useCaseDraft();
  const [mode, setMode] = useState<'type' | 'voice'>('type');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
        {/* Header: case label + red side indicator */}
        <View>
          <Text style={TYPE.display}>New Case</Text>
          <View style={styles.sideLabel}>
            <View style={[styles.dot, { backgroundColor: COLORS.sideA }]} />
            <Text style={[TYPE.caption, { color: COLORS.sideA }]}>Your side</Text>
          </View>
        </View>

        {/* Animated red-vs-blue arena preview (red side active) */}
        <VSArena activeSide="A" />

        {/* Type / Voice toggle — active tab red */}
        <View style={styles.toggle}>
          {(['type', 'voice'] as const).map((m) => (
            <Pressable key={m} onPress={() => setMode(m)} style={[styles.toggleTab, mode === m && styles.toggleActive]}>
              <Text style={[TYPE.caption, { color: mode === m ? '#fff' : COLORS.textSecondary }]}>
                {m === 'type' ? '✏️ Type' : '🎤 Voice'}
              </Text>
            </Pressable>
          ))}
        </View>

        {mode === 'voice' && (
          // Red pulsing mic; transcript drops into the text box below
          <VoiceInput
            color={COLORS.sideA}
            glow={COLORS.sideAGlow}
            onTranscript={(t) => setSideAText((sideAText + ' ' + t).trim().slice(0, MAX))}
          />
        )}

        <View>
          <TextInput
            style={[styles.input, { borderColor: COLORS.sideABorder }]}
            multiline
            maxLength={MAX}
            placeholder="Tell your side. Be honest. The AI sees through everything."
            placeholderTextColor={COLORS.textMuted}
            value={sideAText}
            onChangeText={setSideAText}
          />
          <Text style={[TYPE.caption, { textAlign: 'right', marginTop: 6 }]}>{sideAText.length}/{MAX}</Text>
        </View>

        {/* Category selector */}
        <View>
          <Text style={[TYPE.caption, { marginBottom: 10 }]}>What's the dispute about?</Text>
          <View style={styles.catWrap}>
            {CATEGORIES.map((c) => (
              <Pressable key={c} onPress={() => setCategory(c)} style={[styles.cat, category === c && styles.catActive]}>
                <Text style={[TYPE.body, { color: category === c ? '#fff' : COLORS.textSecondary, fontSize: 13 }]}>{c}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Button title="Next" onPress={() => router.push('/new-case/step2')} disabled={sideAText.trim().length < 10} />

        {/* Step dots: 1 red (current), 2 muted */}
        <View style={styles.dots}>
          <View style={[styles.stepDot, { backgroundColor: COLORS.sideA }]} />
          <View style={[styles.stepDot, { backgroundColor: COLORS.border }]} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  sideLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  toggle: { flexDirection: 'row', gap: 8 },
  toggleTab: {
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.border,
  },
  toggleActive: { backgroundColor: COLORS.sideA, borderColor: COLORS.sideA },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderRadius: RADIUS.card,
    color: COLORS.text, padding: 14, fontSize: 15, minHeight: 140, textAlignVertical: 'top',
  },
  catWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cat: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.border,
  },
  catActive: { backgroundColor: COLORS.sideA, borderColor: COLORS.sideA },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 8 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
});
