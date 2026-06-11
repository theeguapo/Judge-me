// =============================================================
// AdBanner — Google AdMob banner shown on the Home and Verdict
// screens. Automatically hidden for users who paid to remove ads.
// =============================================================
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { COLORS, RADIUS, BORDER_WIDTH } from '@/constants/theme';

const extra = Constants.expoConfig?.extra ?? {};

// Use Google's test IDs during development, real IDs in production.
const adUnitId = __DEV__
  ? TestIds.BANNER
  : Platform.OS === 'ios'
    ? extra.admobBannerIdIos
    : extra.admobBannerIdAndroid;

export default function AdBanner({ isAdFree }: { isAdFree: boolean }) {
  if (isAdFree) return null; // paid users never see ads
  return (
    <View style={styles.wrap}>
      <BannerAd unitId={adUnitId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    overflow: 'hidden',
    alignItems: 'center',
  },
});
