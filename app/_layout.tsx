// =============================================================
// Root layout — wraps the whole app.
// Watches the Supabase login state: logged-out users see
// onboarding/auth, logged-in users land in the tabs.
// Also boots RevenueCat once the user is known.
// =============================================================
import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '@/lib/supabase';
import { initPurchases } from '@/lib/revenuecat';
import { CaseDraftProvider } from '@/lib/caseDraft';
import { COLORS } from '@/constants/theme';

export default function RootLayout() {
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Load any saved session, then listen for login/logout events.
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const inTabs = segments[0] === '(tabs)';
    if (session && !inTabs && segments[0] !== 'new-case' && segments[0] !== 'case') {
      initPurchases(session.user.id);  // start RevenueCat for this user
      router.replace('/(tabs)/home');
    } else if (!session && (inTabs || segments[0] === 'new-case')) {
      router.replace('/');             // kicked back to onboarding when logged out
    }
  }, [session, ready, segments]);

  return (
    <CaseDraftProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.bg },
          animation: 'fade', // smooth screen transitions
        }}
      />
    </CaseDraftProvider>
  );
}
