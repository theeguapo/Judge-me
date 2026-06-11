// =============================================================
// New Case — Step 2: THEIR SIDE (blue).
// Same layout as Step 1 but the active color flips to blue.
// The final "Submit to the Judge" button stays RED — the final
// action is always red.
// =============================================================
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import VSArena from '@/components/VSArena';
import VoiceInput from '@/components/VoiceInput';
import Button from '@/components/Button';
import { useCaseDraft } from '@/lib/caseDraft';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

const MAX = 1000;

export default function Step2() {
  const router = useRouter();
  const { sideBText, setSideBText } = useCaseDraft();
  const [mode, setMode] = useState<'type' | 'voice'>('type');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={TYPE.display}>New Case</Text>
          {/* Blue dot + THEIR SIDE label */}
          <View style={styles.sideLabel}>
            <View style={[styles.dot, { backgroundColor: COLORS.sideB }]} />
            <Text style={[TYPE.caption, { color: COLORS.sideB }]}>Their side</Text>
          </View>
        </View>

        <VSArena activeSide="B" />

        <Text style={[TYPE.body, { color: COLORS.textSecondary }]}>
          Now enter the other person's side. Be fair — the AI will know if you're not.
        </Text>

        {/* Toggle — active tab BLUE on this step */}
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
          // Mic pulses BLUE on this step
          <VoiceInput
            color={COLORS.sideB}
            glow={COLORS.sideBGlow}
            onTranscript={(t) => setSideBText((sideBText + ' ' + t).trim().slice(0, MAX))}
          />
        )}

        <View>
          <TextInput
            style={[styles.input, { borderColor: COLORS.sideBBorder }]}
            multiline
            maxLength={MAX}
            placeholder="Their side of the story, in their words…"
            placeholderTextColor={COLORS.textMuted}
            value={sideBText}
            onChangeText={setSideBText}
          />
          <Text style={[TYPE.caption, { textAlign: 'right', marginTop: 6 }]}>{sideBText.length}/{MAX}</Text>
        </View>

        {/* Final action is always red */}
        <Button title="Submit to the Judge" onPress={() => router.push('/new-case/loading')} disabled={sideBText.trim().length < 10} />

        {/* Step dots: 1 red (done), 2 blue (current) */}
        <View style={styles.dots}>
          <View style={[styles.stepDot, { backgroundColor: COLORS.sideA }]} />
          <View style={[styles.stepDot, { backgroundColor: COLORS.sideB }]} />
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
  toggleActive: { backgroundColor: COLORS.sideB, borderColor: COLORS.sideB },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderRadius: RADIUS.card,
    color: COLORS.text, padding: 14, fontSize: 15, minHeight: 140, textAlignVertical: 'top',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 8 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
});
