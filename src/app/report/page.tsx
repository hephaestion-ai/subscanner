'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { loadResults, isUnlocked, setUnlocked } from '@/lib/store';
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

const REC_COLORS: Record<string, string> = {
  bundle: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
  card_perk: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
  annual: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  duplicate: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  downgrade: 'bg-orange-500/10 text-orange-300 border-orange-500/20',
};

export default function ReportPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400 text-lg animate-pulse">Loading your report...</div>
      </div>
    }>
      <ReportContent />
    </Suspense>
  );
}

function ReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [results, setResults] = useState<SavingsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function init() {
      const sessionId = searchParams.get('session_id');

      // If returning from Stripe with a session_id, verify server-side
      if (sessionId) {
        try {
          const res = await fetch(`/api/verify-session?session_id=${sessionId}`);
          const data = await res.json();
          if (data.unlocked) {
            setUnlocked(sessionId);
            // Clean the URL
            window.history.replaceState({}, '', '/report');
          } else {
            router.push('/results');
            return;
          }
        } catch {
          router.push('/results');
          return;
        }
      } else if (!isUnlocked()) {
        router.push('/results');
        return;
      }

      const r = loadResults();
      if (!r) {
        router.push('/scan');
        return;
      }
      setResults(r);
      setLoading(false);
    }
    init();
  }, [router, searchParams]);

  function toggleCheck(key: string) {
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400 text-lg animate-pulse">Loading your report...</div>
      </div>
    );
  }

  if (!results) return null;

  const completedCount = Object.values(checked).filter(Boolean).length;
  const totalActions = results.recommendations.reduce((sum, r) => sum + (r.actionItems?.length ?? 0), 0);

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
          <div className="flex items-center gap-3">
            {completedCount > 0 && (
              <span className="text-emerald-400 text-sm font-medium">{completedCount}/{totalActions} actions done</span>
            )}
            <Link href="/scan">
              <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                Re-scan
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Celebration banner */}
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-zinc-900 to-emerald-500/5 p-8 text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-3xl font-extrabold text-white mb-2">
            You&apos;re saving <span className="text-emerald-400">${results.annualSavings.toFixed(2)}/year</span>
          </h1>
          <p className="text-zinc-400 text-lg">
            That&apos;s <span className="text-white font-semibold">${results.monthlySavings.toFixed(2)}/month</span> in potential savings we found for you.
            Follow the steps below to claim every dollar.
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
            <div className="text-3xl font-extrabold text-white">${results.currentMonthlyTotal.toFixed(2)}</div>
            <div className="text-zinc-500 text-sm mt-1">current monthly spend</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
            <div className="text-3xl font-extrabold text-emerald-400">${results.potentialMonthlyTotal.toFixed(2)}</div>
            <div className="text-zinc-500 text-sm mt-1">after savings</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
            <div className="text-3xl font-extrabold text-emerald-400">{results.recommendations.length}</div>
            <div className="text-zinc-500 text-sm mt-1">recommendations</div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Your Action Plan</h2>
          {results.recommendations.length === 0 ? (
            <Card className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
              <p className="text-zinc-400">No specific recommendations found. Your subscriptions are already well-optimized!</p>
            </Card>
          ) : (
            results.recommendations
              .sort((a, b) => b.monthlySavings - a.monthlySavings)
              .map((rec, i) => (
                <Card key={i} className="rounded-xl border border-zinc-800 bg-zinc-900">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{REC_ICONS[rec.type] ?? '💡'}</span>
                          <Badge className={`text-xs font-medium ${REC_COLORS[rec.type] ?? 'bg-zinc-700 text-zinc-300 border-zinc-600'}`}>
                            {REC_LABELS[rec.type] ?? rec.type}
                          </Badge>
                          <Badge className="text-xs bg-zinc-800 text-zinc-400 border-zinc-700">
                            Priority #{i + 1}
                          </Badge>
                        </div>
                        <CardTitle className="text-white text-xl">{rec.title}</CardTitle>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-emerald-400 font-extrabold text-2xl">${rec.monthlySavings.toFixed(2)}</div>
                        <div className="text-zinc-500 text-xs">/month</div>
                        <div className="text-zinc-400 text-sm font-semibold mt-1">${rec.annualSavings.toFixed(2)}/yr</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-zinc-300 leading-relaxed">{rec.description}</p>

                    {rec.actionItems && rec.actionItems.length > 0 && (
                      <div className="rounded-lg bg-zinc-800/50 border border-zinc-700 p-4 space-y-3">
                        <p className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Action Items</p>
                        {rec.actionItems.map((item, j) => {
                          const key = `${i}-${j}`;
                          const isDone = checked[key];
                          return (
                            <label
                              key={j}
                              className={`flex items-start gap-3 cursor-pointer group ${isDone ? 'opacity-60' : ''}`}
                            >
                              <div
                                className={`w-5 h-5 rounded flex-shrink-0 mt-0.5 border-2 flex items-center justify-center transition-colors ${
                                  isDone
                                    ? 'bg-emerald-500 border-emerald-500'
                                    : 'border-zinc-600 group-hover:border-emerald-500'
                                }`}
                                onClick={() => toggleCheck(key)}
                              >
                                {isDone && (
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                              <span className={`text-sm leading-relaxed ${isDone ? 'line-through text-zinc-500' : 'text-zinc-300'}`}>
                                {item}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
          )}
        </div>

        {/* Footer CTA */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
          <p className="text-zinc-400 mb-4">Know someone else who could save money on subscriptions?</p>
          <div className="flex gap-3 justify-center">
            <Link href="/">
              <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                Share SubScanner
              </Button>
            </Link>
            <Link href="/scan">
              <Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
                Run Another Scan
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
