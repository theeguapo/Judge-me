// =============================================================
// VSArena — the animated Red vs Blue arena preview.
// Side A (red) card vs Side B (blue) card, a floating VS badge
// between them, pulsing glows, and a faint scan line drifting
// across the background for motion depth.
// =============================================================
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

type Props = { activeSide?: 'A' | 'B' };

export default function VSArena({ activeSide }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;   // glow pulse
  const float = useRef(new Animated.Value(0)).current;   // VS badge float
  const scan = useRef(new Animated.Value(0)).current;    // scan line sweep

  useEffect(() => {
    // Pulse glow: breathes in and out forever.
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    // Float: the VS badge gently bobs up and down.
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    // Scan line: a faint horizontal line sweeping down the arena.
    Animated.loop(
      Animated.timing(scan, { toValue: 1, duration: 4000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const scanY = scan.interpolate({ inputRange: [0, 1], outputRange: [0, 120] });

  return (
    <View style={styles.arena}>
      {/* Faint scan line drifting across the arena background */}
      <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]} />

      {/* Side A — RED, always */}
      <Animated.View
        style={[
          styles.sideCard,
          { backgroundColor: COLORS.sideAGlow, borderColor: COLORS.sideABorder, opacity: activeSide === 'B' ? 0.5 : glowOpacity },
        ]}
      >
        <Text style={[TYPE.caption, { color: COLORS.sideA }]}>Side A</Text>
        <Text style={styles.sideName}>You</Text>
      </Animated.View>

      {/* Floating VS badge */}
      <Animated.View style={[styles.vsBadge, { transform: [{ translateY: floatY }] }]}>
        <Text style={styles.vsText}>VS</Text>
      </Animated.View>

      {/* Side B — BLUE, always */}
      <Animated.View
        style={[
          styles.sideCard,
          { backgroundColor: COLORS.sideBGlow, borderColor: COLORS.sideBBorder, opacity: activeSide === 'A' ? 0.5 : glowOpacity },
        ]}
      >
        <Text style={[TYPE.caption, { color: COLORS.sideB }]}>Side B</Text>
        <Text style={styles.sideName}>Them</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  arena: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.cardLarge,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    padding: 16,
    overflow: 'hidden',
    height: 120,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  sideCard: {
    flex: 1,
    borderRadius: RADIUS.card,
    borderWidth: BORDER_WIDTH,
    paddingVertical: 18,
    alignItems: 'center',
    gap: 4,
  },
  sideName: { ...TYPE.heading },
  vsBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginHorizontal: 10,
    backgroundColor: COLORS.bg,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: { color: COLORS.text, fontWeight: '700', fontSize: 14, letterSpacing: 1 },
});
