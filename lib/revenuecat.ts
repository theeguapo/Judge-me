// =============================================================
// RevenueCat — handles the $4.99 one-time "Remove Ads" purchase.
// RevenueCat talks to Apple/Google for us and verifies receipts.
// =============================================================
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';
import Constants from 'expo-constants';
import { confirmAdFree } from './api';

const extra = Constants.expoConfig?.extra ?? {};

// The entitlement you create in the RevenueCat dashboard.
const ENTITLEMENT_ID = 'ad_free';

// Call once when the app starts, after the user logs in.
export function initPurchases(userId: string) {
  Purchases.configure({
    apiKey: Platform.OS === 'ios' ? extra.revenueCatApiKeyIos : extra.revenueCatApiKeyAndroid,
    appUserID: userId, // ties the purchase to the Supabase user
  });
}

// Returns true if the user already owns the ad-free upgrade.
export async function checkAdFree(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return ENTITLEMENT_ID in info.entitlements.active;
  } catch {
    return false;
  }
}

// Starts the $4.99 purchase flow. Returns true on success.
export async function buyAdFree(): Promise<boolean> {
  try {
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages[0];
    if (!pkg) throw new Error('No purchase available');
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const owned = ENTITLEMENT_ID in customerInfo.entitlements.active;
    if (owned) await confirmAdFree(); // sync is_ad_free to Supabase
    return owned;
  } catch (e: any) {
    if (e.userCancelled) return false;
    throw e;
  }
}

// "Restore purchases" — required by Apple for one-time purchases.
export async function restorePurchases(): Promise<boolean> {
  const info = await Purchases.restorePurchases();
  const owned = ENTITLEMENT_ID in info.entitlements.active;
  if (owned) await confirmAdFree();
  return owned;
}
