// =============================================================
// Supabase client — handles login, signup, and session storage.
// The app talks to Supabase for AUTH ONLY. All case/verdict data
// goes through our own backend (so the Claude API key stays secret).
// =============================================================
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const supabase = createClient(extra.supabaseUrl, extra.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,        // keeps the user logged in between app opens
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
