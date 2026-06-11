// =============================================================
// Auth screen — email + password sign up / log in, plus
// "Continue with Google" through Supabase OAuth.
// =============================================================
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabase';
import { COLORS, RADIUS, BORDER_WIDTH, TYPE } from '@/constants/theme';

export default function Auth() {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      if (mode === 'signup') {
        // Username is stored in user metadata; a database trigger
        // copies it into the public users table (see schema.sql).
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { username } },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      // Root layout notices the new session and routes to Home.
    } catch (e: any) {
      Alert.alert('Hmm', e.message);
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    // Opens the Google login page; Supabase redirects back into the app.
    const redirectTo = Linking.createURL('/');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) Alert.alert('Hmm', error.message);
    else if (data?.url) Linking.openURL(data.url);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <Text style={TYPE.display}>JudgeMe ⚖️</Text>
        <Text style={[TYPE.body, { color: COLORS.textSecondary, marginBottom: 24 }]}>
          {mode === 'signup' ? 'Create your account to start settling.' : 'Welcome back to the courtroom.'}
        </Text>

        {mode === 'signup' && (
          <TextInput
            style={styles.input} placeholder="Username" placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none" value={username} onChangeText={setUsername}
          />
        )}
        <TextInput
          style={styles.input} placeholder="Email" placeholderTextColor={COLORS.textMuted}
          autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}
        />
        <TextInput
          style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textMuted}
          secureTextEntry value={password} onChangeText={setPassword}
        />

        <Button title={mode === 'signup' ? 'Sign up' : 'Log in'} onPress={submit} loading={busy} />
        <View style={{ height: 12 }} />
        <Button title="Continue with Google" variant="surface" onPress={googleSignIn} />

        <Pressable onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          <Text style={[TYPE.body, { color: COLORS.textSecondary, textAlign: 'center', marginTop: 20 }]}>
            {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
            <Text style={{ color: COLORS.sideA }}>{mode === 'signup' ? 'Log in' : 'Sign up'}</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    color: COLORS.text,
    padding: 14,
    fontSize: 15,
    marginBottom: 12,
  },
});
