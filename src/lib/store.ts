'use client';

import type { UserSubscription, UserCard, SavingsResult } from '@/types';

const SUBS_KEY = 'subscanner_subs';
const CARDS_KEY = 'subscanner_cards';
const RESULTS_KEY = 'subscanner_results';
const UNLOCKED_KEY = 'subscanner_unlocked';

export function saveSubs(subs: UserSubscription[]) {
  if (typeof window !== 'undefined') localStorage.setItem(SUBS_KEY, JSON.stringify(subs));
}
export function loadSubs(): UserSubscription[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(SUBS_KEY) || '[]'); } catch { return []; }
}

export function saveCards(cards: UserCard[]) {
  if (typeof window !== 'undefined') localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
}
export function loadCards(): UserCard[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(CARDS_KEY) || '[]'); } catch { return []; }
}

export function saveResults(results: SavingsResult) {
  if (typeof window !== 'undefined') localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
}
export function loadResults(): SavingsResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function setUnlocked(stripeSessionId: string) {
  if (typeof window !== 'undefined') localStorage.setItem(UNLOCKED_KEY, stripeSessionId);
}
export function getUnlockToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(UNLOCKED_KEY);
}
export function isUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem(UNLOCKED_KEY);
  // Must be a Stripe session ID (starts with cs_) — not just '1'
  return typeof token === 'string' && token.startsWith('cs_');
}
