// =============================================================
// WinRateChart — circular progress ring showing the user's win
// rate. Red fill on a dark track, built with two rotated half
// circles (no chart library needed).
// =============================================================
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, TYPE } from '@/constants/theme';

type Props = { winRate: number; size?: number; label?: string };

export default function WinRateChart({ winRate, size = 110, label }: Props) {
  const clamped = Math.max(0, Math.min(100, winRate));
  const r = size / 2;
  const thickness = 10;

  // Two half-circle layers rotate to "fill" the ring proportionally.
  const leftDeg = clamped > 50 ? 180 : (clamped / 50) * 180;
  const rightDeg = clamped > 50 ? ((clamped - 50) / 50) * 180 : 0;

  const half = (deg: number, side: 'left' | 'right') => ({
    position: 'absolute' as const,
    width: size,
    height: size,
    borderRadius: r,
    borderWidth: thickness,
    borderColor: 'transparent',
    [side === 'left' ? 'borderLeftColor' : 'borderRightColor']: COLORS.sideA,
    [side === 'left' ? 'borderBottomColor' : 'borderTopColor']: COLORS.sideA,
    transform: [{ rotate: `${deg}deg` }],
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Dark track ring */}
      <View style={[styles.track, { width: size, height: size, borderRadius: r, borderWidth: thickness }]} />
      {/* Red fill */}
      {clamped > 0 && <View style={half(45 + leftDeg, 'left')} />}
      {clamped > 50 && <View style={half(45 + rightDeg, 'right')} />}
      <View style={{ alignItems: 'center' }}>
        <Text style={[TYPE.display, { color: COLORS.sideA, fontSize: size * 0.24 }]}>{Math.round(clamped)}%</Text>
        {label ? <Text style={[TYPE.caption]}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { position: 'absolute', borderColor: COLORS.border },
});
