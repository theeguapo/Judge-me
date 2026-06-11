// =============================================================
// Button — the app's standard button. Variants:
//  - "red"     : primary action (always red, even on Step 2)
//  - "surface" : dark secondary button with white text
//  - "redOutline" : dark surface with red border (Remove Ads)
// =============================================================
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, RADIUS, BORDER_WIDTH } from '@/constants/theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'red' | 'surface' | 'redOutline';
  disabled?: boolean;
  loading?: boolean;
};

export default function Button({ title, onPress, variant = 'red', disabled, loading }: Props) {
  const base =
    variant === 'red'
      ? { backgroundColor: COLORS.sideA }
      : variant === 'redOutline'
        ? { backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.sideA }
        : { backgroundColor: COLORS.surface, borderWidth: BORDER_WIDTH, borderColor: COLORS.border };

  const textColor = variant === 'redOutline' ? COLORS.sideA : COLORS.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.btn, base, (disabled || pressed) && { opacity: 0.6 }]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <Text style={[styles.text, { color: textColor }]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: RADIUS.button, paddingVertical: 16, alignItems: 'center', width: '100%' },
  text: { fontSize: 15, fontWeight: '600' },
});
