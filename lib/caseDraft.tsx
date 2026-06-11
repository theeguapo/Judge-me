// =============================================================
// Case Draft store — remembers what the user typed in Step 1
// (their side) while they move to Step 2 (the other side).
// Simple React Context shared across the new-case screens.
// =============================================================
import React, { createContext, useContext, useState } from 'react';
import type { Verdict } from './api';

type Draft = {
  category: string;
  sideAText: string;
  sideBText: string;
  verdict: Verdict | null;
  setCategory: (c: string) => void;
  setSideAText: (t: string) => void;
  setSideBText: (t: string) => void;
  setVerdict: (v: Verdict | null) => void;
  reset: () => void;
};

const Ctx = createContext<Draft | null>(null);

export function CaseDraftProvider({ children }: { children: React.ReactNode }) {
  const [category, setCategory] = useState('Other');
  const [sideAText, setSideAText] = useState('');
  const [sideBText, setSideBText] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const reset = () => {
    setCategory('Other');
    setSideAText('');
    setSideBText('');
    setVerdict(null);
  };

  return (
    <Ctx.Provider value={{ category, sideAText, sideBText, verdict, setCategory, setSideAText, setSideBText, setVerdict, reset }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCaseDraft() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCaseDraft must be used inside CaseDraftProvider');
  return ctx;
}
