// =============================================================
// Backend API helper — every network call the app makes goes
// through here. It automatically attaches the user's login token
// so the backend knows who is asking.
// =============================================================
import Constants from 'expo-constants';
import { supabase } from './supabase';

const API_URL = Constants.expoConfig?.extra?.apiUrl;

// Internal helper: make an authenticated request to our backend.
async function request(path: string, options: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

// ---- Types the backend returns ----
export type Verdict = {
  id: string;
  case_number: number;
  category: string;
  winner: 'A' | 'B' | 'TIE';
  verdict_summary: string;
  full_verdict: string;
  side_a_rights: string[];
  side_b_rights: string[];
  improvements: string[];
  score_a: number;
  score_b: number;
  created_at: string;
};

export type CaseRowData = {
  id: string;
  case_number: number;
  category: string;
  winner: 'A' | 'B' | 'TIE';
  created_at: string;
};

export type LeaderboardEntry = {
  user_id: string;
  username: string;
  avatar_color: string;
  total_cases: number;
  wins: number;
  win_rate: number;
};

export type ProfileStats = {
  username: string;
  created_at: string;
  is_ad_free: boolean;
  total_cases: number;
  wins: number;
  win_rate: number;
};

// ---- API calls ----

// Submit a new case to the AI judge. Returns the full verdict.
export function submitCase(input: { category: string; side_a_text: string; side_b_text: string }) {
  return request('/api/cases', { method: 'POST', body: JSON.stringify(input) }) as Promise<Verdict>;
}

// Get the user's case history (newest first).
export function getCases() {
  return request('/api/cases') as Promise<CaseRowData[]>;
}

// Get one full case + verdict by id.
export function getCase(id: string) {
  return request(`/api/cases/${id}`) as Promise<Verdict>;
}

// Get the leaderboard. period = 'global' or 'week'.
export function getLeaderboard(period: 'global' | 'week') {
  return request(`/api/leaderboard?period=${period}`) as Promise<LeaderboardEntry[]>;
}

// Get the current user's profile stats (win rate, totals, ad-free status).
export function getProfile() {
  return request('/api/profile') as Promise<ProfileStats>;
}

// Send a voice recording to the backend for transcription.
// `uri` is the local file path of the recorded audio.
export async function transcribeAudio(uri: string): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const form = new FormData();
  // @ts-ignore — React Native FormData accepts {uri, name, type}
  form.append('audio', { uri, name: 'recording.m4a', type: 'audio/m4a' });

  const res = await fetch(`${API_URL}/api/transcribe`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error('Transcription failed');
  const json = await res.json();
  return json.text;
}

// Tell the backend the user bought ad removal (RevenueCat already
// verified the payment — this just syncs the flag to Supabase).
export function confirmAdFree() {
  return request('/api/purchase/confirm', { method: 'POST' });
}
