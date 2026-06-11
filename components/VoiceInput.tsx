// =============================================================
// VoiceInput — the big pulsing microphone button.
// Records audio with expo-av, sends it to the backend for
// transcription, and hands the text back to the parent screen.
// `color` is red on Step 1 (your side) and blue on Step 2.
// =============================================================
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Audio } from 'expo-av';
import { COLORS, TYPE } from '@/constants/theme';
import { transcribeAudio } from '@/lib/api';

type Props = {
  color: string;                       // COLORS.sideA or COLORS.sideB
  glow: string;                        // matching glow color
  onTranscript: (text: string) => void;
};

export default function VoiceInput({ color, glow, onTranscript }: Props) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Tap the mic and start talking');
  const pulse = useRef(new Animated.Value(0)).current;

  // Pulse animation runs while recording.
  useEffect(() => {
    if (recording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(0);
    }
  }, [recording]);

  async function start() {
    // Ask for microphone permission, then start recording.
    const perm = await Audio.requestPermissionsAsync();
    if (!perm.granted) {
      setStatus('Microphone permission is needed for voice input');
      return;
    }
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(recording);
    setStatus('Listening… tap again to stop');
  }

  async function stop() {
    if (!recording) return;
    setBusy(true);
    setStatus('Transcribing…');
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      if (uri) {
        const text = await transcribeAudio(uri);  // backend turns speech into text
        onTranscript(text);
        setStatus('Done — review your words below');
      }
    } catch {
      setStatus('Something went wrong. Try again or switch to typing.');
    } finally {
      setBusy(false);
    }
  }

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.6] });

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.ring, { backgroundColor: glow, opacity: recording ? ringOpacity : 0.15, transform: [{ scale }] }]} />
      <Pressable
        disabled={busy}
        onPress={recording ? stop : start}
        style={[styles.mic, { backgroundColor: color, opacity: busy ? 0.5 : 1 }]}
      >
        <Text style={styles.micIcon}>🎤</Text>
      </Pressable>
      <Text style={[TYPE.body, { color: COLORS.textSecondary, marginTop: 12 }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 24 },
  ring: { position: 'absolute', top: 8, width: 120, height: 120, borderRadius: 60 },
  mic: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  micIcon: { fontSize: 34 },
});
