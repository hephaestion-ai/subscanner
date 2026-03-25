'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { loadResults } from '@/lib/store';
import type { SavingsResult } from '@/types';

const REC_ICONS: Record<string, string> = {
  bundle: '📦',
  card_perk: '💳',
  annual: '📅',
  duplicate: '✂️',
  downgrade: '⬇️',
};

const REC_LABELS: Record<string, string> = {
  bundle: 'Bundle Deal',
  card_perk: 'Card Perk',
  annual: 'Annual Savings',
  duplicate: 'Overlap Alert',
  downgrade: 'Downgrade Option',
};

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<SavingsResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const r = loadResults();
    if (!r) {
      router.push('/scan');
      return;
    }
    setResults(r);
    setLoading(false);
  }, [router]);

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  async function handleUnlock() {
    setCheckoutLoading(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scanId: Date.now().toString() }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setCheckoutError('Could not start checkout. Please try again.');
        setCheckoutLoading(false);
      }
    } catch {
      setCheckoutError('Something went wrong. Please try again.');
      setCheckoutLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400 text-lg animate-pulse">Analyzing your subscriptions...</div>
      </div>
    );
  }

  if (!results) return null;

  const bundleSavings = results.recommendations
    .filter(r => r.type === 'bundle')
    .reduce((s, r) => s + r.monthlySavings, 0);
  const cardSavings = results.recommendations
    .filter(r => r.type === 'card_perk')
    .reduce((s, r) => s + r.monthlySavings, 0);
  const annualSavings = results.recommendations
    .filter(r => r.type === 'annual')
    .reduce((s, r) => s + r.monthlySavings, 0);
  const otherSavings = results.monthlySavings - bundleSavings - cardSavings - annualSavings;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white">SubScanner</span>
          </Link>
          <Link href="/scan">
            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
              Edit Subscriptions
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Savings summary */}
        <div className="text-center py-10">
          <p className="text-zinc-400 mb-3 text-lg">Based on your {results.currentMonthlyTotal > 0 ? `$${results.currentMonthlyTotal.toFixed(2)}/month` : ''} in subscriptions</p>
          <div className="text-7xl font-extrabold text-emerald-400 mb-2">
            ${results.monthlySavings.toFixed(2)}
          </div>
          <p className="text-2xl text-white font-semibold mb-2">per month in potential savings</p>
          <p className="text-zinc-400 text-lg">That&apos;s <span className="text-emerald-400 font-bold">${results.annualSavings.toFixed(2)}/year</span> you could keep.</p>
        </div>

        {/* Savings breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {bundleSavings > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <div className="text-2xl mb-2">📦</div>
              <div className="text-emerald-400 font-bold text-xl">${bundleSavings.toFixed(2)}</div>
              <div className="text-zinc-500 text-xs mt-1">Bundle deals</div>
            </div>
          )}
          {cardSavings > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <div className="text-2xl mb-2">💳</div>
              <div className="text-emerald-400 font-bold text-xl">${cardSavings.toFixed(2)}</div>
              <div className="text-zinc-500 text-xs mt-1">Card perks</div>
            </div>
          )}
          {annualSavings > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <div className="text-2xl mb-2">📅</div>
              <div className="text-emerald-400 font-bold text-xl">${annualSavings.toFixed(2)}</div>
              <div className="text-zinc-500 text-xs mt-1">Annual billing</div>
            </div>
          )}
          {otherSavings > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <div className="text-2xl mb-2">✂️</div>
              <div className="text-emerald-400 font-bold text-xl">${otherSavings.toFixed(2)}</div>
              <div className="text-zinc-500 text-xs mt-1">Other savings</div>
            </div>
          )}
          {results.monthlySavings === 0 && (
            <div className="col-span-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
              <p className="text-zinc-400">We didn&apos;t find significant savings opportunities with your current subscriptions.</p>
              <p className="text-zinc-500 text-sm mt-2">Try adding more subscriptions or credit cards for more analysis.</p>
            </div>
          )}
        </div>

        {/* Blurred recommendations preview */}
        {results.recommendations.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              Your {results.recommendations.length} Savings Recommendation{results.recommendations.length !== 1 ? 's' : ''}
            </h2>
            <div className="space-y-4 relative">
              {results.recommendations.slice(0, 3).map((rec, i) => (
                <div
                  key={i}
                  className={`rounded-xl border border-zinc-800 bg-zinc-900 p-5 ${i >= 1 ? 'blur-sm pointer-events-none select-none' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{REC_ICONS[rec.type] ?? '💡'}</span>
                        <Badge className="text-xs bg-zinc-700 text-zinc-300 border-zinc-600">
                          {REC_LABELS[rec.type] ?? rec.type}
                        </Badge>
                      </div>
                      <h3 className="text-white font-semibold text-lg">{rec.title}</h3>
                      {i === 0 ? (
                        <p className="text-zinc-400 text-sm mt-1">{rec.description}</p>
                      ) : (
                        <div className="h-4 bg-zinc-700 rounded mt-2 w-3/4" />
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-emerald-400 font-bold text-2xl">${rec.monthlySavings.toFixed(2)}</div>
                      <div className="text-zinc-500 text-xs">per month</div>
                    </div>
                  </div>
                  {i === 0 && rec.actionItems && rec.actionItems.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-zinc-800">
                      <div className="h-3 bg-zinc-800 rounded w-1/2 mb-2" />
                      <div className="h-3 bg-zinc-800 rounded w-2/3 mb-2" />
                      <div className="h-3 bg-zinc-800 rounded w-1/3" />
                    </div>
                  )}
                </div>
              ))}

              {results.recommendations.length > 1 && (
                <div className="absolute inset-0 top-[160px] bg-gradient-to-b from-transparent via-zinc-950/80 to-zinc-950 pointer-events-none" />
              )}
            </div>
          </div>
        )}

        {/* Paywall */}
        <Card className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-zinc-900 to-zinc-950 shadow-xl shadow-emerald-500/5">
          <CardHeader className="pb-4 text-center pt-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <CardTitle className="text-2xl text-white font-bold">Unlock Your Full Savings Report</CardTitle>
            <p className="text-zinc-400 mt-2">One-time payment. No subscription.</p>
          </CardHeader>
          <CardContent className="space-y-6 pb-8 px-8">
            <div className="text-center">
              <span className="text-5xl font-extrabold text-white">$4.99</span>
              <span className="text-zinc-400 ml-2">one-time</span>
            </div>

            <ul className="space-y-3">
              {[
                `Full breakdown of all ${results.recommendations.length} savings recommendation${results.recommendations.length !== 1 ? 's' : ''}`,
                'Step-by-step action plan for each savings opportunity',
                'Exact dollar amounts and which services to change',
                'Bundle switching instructions with direct links',
                'Card perk activation guide',
                'Priority order — biggest savings first',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-zinc-300">
                  <svg className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>

            <Button
              onClick={handleUnlock}
              disabled={checkoutLoading}
              size="lg"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg py-6 rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {checkoutLoading ? 'Redirecting to checkout...' : 'Unlock Full Report — $4.99'}
            </Button>

            {checkoutError && (
              <p className="text-red-400 text-sm text-center">{checkoutError}</p>
            )}

            <p className="text-zinc-600 text-xs text-center">
              You found ${results.monthlySavings.toFixed(2)}/month in savings. This report pays for itself in {results.monthlySavings > 0 ? Math.ceil(4.99 / results.monthlySavings) : '?'} day{Math.ceil(4.99 / Math.max(results.monthlySavings, 0.01)) !== 1 ? 's' : ''}.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
