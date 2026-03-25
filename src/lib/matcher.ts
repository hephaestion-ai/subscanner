import { subscriptions } from './data';
import type { Subscription } from '@/types';

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function fuzzySearch(query: string): Subscription[] {
  if (!query || query.trim().length < 2) return [];
  const q = normalize(query);
  return subscriptions
    .filter(s => {
      const name = normalize(s.name);
      return name.includes(q) || q.includes(name.substring(0, 4));
    })
    .slice(0, 8);
}

export function matchByName(name: string): Subscription | undefined {
  const q = normalize(name);
  return subscriptions.find(s => normalize(s.name) === q) ||
    subscriptions.find(s => normalize(s.name).includes(q) || q.includes(normalize(s.name).substring(0, 5)));
}
