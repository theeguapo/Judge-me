// =============================================================
// Tab bar — dark bottom navigation, active tab in red.
// Tabs: Home | Cases | Leaderboard | Profile
// =============================================================
import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { COLORS, BORDER_WIDTH } from '@/constants/theme';

function Icon({ glyph, color }: { glyph: string; color: string }) {
  return <Text style={{ fontSize: 20, color }}>{glyph}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: BORDER_WIDTH,
          borderTopColor: COLORS.border,
        },
        tabBarActiveTintColor: COLORS.sideA,   // active tab = red
        tabBarInactiveTintColor: COLORS.textMuted,
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color }) => <Icon glyph="⌂" color={color} /> }} />
      <Tabs.Screen name="cases" options={{ title: 'Cases', tabBarIcon: ({ color }) => <Icon glyph="🗂" color={color} /> }} />
      <Tabs.Screen name="leaderboard" options={{ title: 'Leaderboard', tabBarIcon: ({ color }) => <Icon glyph="🏆" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <Icon glyph="👤" color={color} /> }} />
    </Tabs>
  );
}
