import subscriptionsData from '../../data/subscriptions.json';
import bundlesData from '../../data/bundles.json';
import type { Subscription, Bundle } from '@/types';

export const subscriptions: Subscription[] = subscriptionsData as Subscription[];
export const bundles: Bundle[] = bundlesData as Bundle[];

export function getSubscriptionById(id: string): Subscription | undefined {
  return subscriptions.find(s => s.id === id);
}

export function getBundleById(id: string): Bundle | undefined {
  return bundles.find(b => b.id === id);
}

export const CREDIT_CARDS = [
  { id: 'amex_gold', name: 'Amex Gold Card' },
  { id: 'amex_platinum', name: 'Amex Platinum Card' },
  { id: 'chase_sapphire_preferred', name: 'Chase Sapphire Preferred' },
  { id: 'chase_sapphire_reserve', name: 'Chase Sapphire Reserve' },
  { id: 'capital_one_venture_x', name: 'Capital One Venture X' },
  { id: 'citi_strata_premier', name: 'Citi Strata Premier' },
  { id: 'us_bank_altitude_reserve', name: 'US Bank Altitude Reserve' },
  { id: 'apple_card', name: 'Apple Card' },
  { id: 'prime_visa', name: 'Amazon Prime Visa' },
  { id: 'wells_fargo_autograph', name: 'Wells Fargo Autograph' },
];
