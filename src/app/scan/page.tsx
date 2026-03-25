'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fuzzySearch } from '@/lib/matcher';
import { runOptimizer } from '@/lib/optimizer';
import { saveSubs, saveCards, saveResults } from '@/lib/store';
import { CREDIT_CARDS } from '@/lib/data';
import type { UserSubscription, UserCard, Subscription } from '@/types';

let idCounter = 0;
function generateId() {
  return `sub_${Date.now()}_${++idCounter}`;
}

export default function ScanPage() {
  const router = useRouter();

  // Subscription search state
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Subscription[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedService, setSelectedService] = useState<Subscription | null>(null);
  const [selectedTier, setSelectedTier] = useState('');
  const [customPrice, setCustomPrice] = useState('');

  // Custom subscription state
  const [customName, setCustomName] = useState('');
  const [customMonthlyPrice, setCustomMonthlyPrice] = useState('');

  // User's subscription list
  const [userSubs, setUserSubs] = useState<UserSubscription[]>([]);

  // Credit cards
  const [userCards, setUserCards] = useState<UserCard[]>([]);
  const [cardSearchQuery, setCardSearchQuery] = useState('');

  // Drag-and-drop state
  const [isDragOver, setIsDragOver] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // Search
  useEffect(() => {
    if (query.trim().length >= 2) {
      const results = fuzzySearch(query);
      setSearchResults(results);
      setShowResults(true);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [query]);

  function handleSelectService(service: Subscription) {
    setSelectedService(service);
    setQuery(service.name);
    setShowResults(false);
    // Pre-select cheapest tier
    if (service.plans.length > 0) {
      setSelectedTier(service.plans[0].tier);
      setCustomPrice(service.plans[0].monthlyPrice.toFixed(2));
    }
  }

  function handleTierChange(tier: string) {
    setSelectedTier(tier);
    if (selectedService) {
      const plan = selectedService.plans.find(p => p.tier === tier);
      if (plan) setCustomPrice(plan.monthlyPrice.toFixed(2));
    }
  }

  function handleAddSubscription() {
    if (!selectedService && !query.trim()) return;
    const price = parseFloat(customPrice) || 0;

    if (selectedService) {
      const newSub: UserSubscription = {
        id: generateId(),
        serviceId: selectedService.id,
        name: selectedService.name,
        tier: selectedTier || null,
        monthlyPrice: price,
        isCustom: false,
      };
      setUserSubs(prev => [...prev, newSub]);
    } else {
      const newSub: UserSubscription = {
        id: generateId(),
        serviceId: null,
        name: query.trim(),
        tier: null,
        monthlyPrice: price,
        isCustom: true,
      };
      setUserSubs(prev => [...prev, newSub]);
    }

    setQuery('');
    setSelectedService(null);
    setSelectedTier('');
    setCustomPrice('');
    setSearchResults([]);
  }

  function handleAddCustom() {
    if (!customName.trim()) return;
    const price = parseFloat(customMonthlyPrice) || 0;
    const newSub: UserSubscription = {
      id: generateId(),
      serviceId: null,
      name: customName.trim(),
      tier: null,
      monthlyPrice: price,
      isCustom: true,
    };
    setUserSubs(prev => [...prev, newSub]);
    setCustomName('');
    setCustomMonthlyPrice('');
  }

  function handleRemoveSub(id: string) {
    setUserSubs(prev => prev.filter(s => s.id !== id));
  }

  function handleToggleCard(card: { id: string; name: string }) {
    setUserCards(prev => {
      const exists = prev.find(c => c.id === card.id);
      if (exists) return prev.filter(c => c.id !== card.id);
      return [...prev, { id: card.id, name: card.name }];
    });
  }

  function handleFindSavings() {
    if (userSubs.length === 0) return;
    const results = runOptimizer(userSubs, userCards);
    saveSubs(userSubs);
    saveCards(userCards);
    saveResults(results);
    router.push('/results');
  }

  const filteredCards = CREDIT_CARDS.filter(c =>
    cardSearchQuery === '' ||
    c.name.toLowerCase().includes(cardSearchQuery.toLowerCase())
  );

  const monthlyTotal = userSubs.reduce((sum, s) => sum + s.monthlyPrice, 0);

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
          {userSubs.length > 0 && (
            <div className="text-zinc-400 text-sm">
              <span className="text-white font-semibold">{userSubs.length}</span> subscription{userSubs.length !== 1 ? 's' : ''} · <span className="text-emerald-400 font-semibold">${monthlyTotal.toFixed(2)}/mo</span>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Add Your Subscriptions</h1>
          <p className="text-zinc-400">Search for services you pay for, select your plan, and we&apos;ll find your savings.</p>
        </div>

        {/* Search */}
        <Card className="rounded-xl border border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg">Search Subscriptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Search Netflix, Spotify, Disney+..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => query.trim().length >= 2 && setShowResults(true)}
                    className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:ring-emerald-500/20"
                  />
                  {showResults && searchResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden">
                      {searchResults.map(service => (
                        <button
                          key={service.id}
                          onClick={() => handleSelectService(service)}
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-zinc-700 transition-colors text-left"
                        >
                          <div>
                            <div className="text-white font-medium">{service.name}</div>
                            <div className="text-zinc-400 text-xs capitalize">{service.category.replace(/_/g, ' ')}</div>
                          </div>
                          <div className="text-emerald-400 text-sm font-medium">
                            from ${Math.min(...service.plans.map(p => p.monthlyPrice)).toFixed(2)}/mo
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tier selector */}
            {selectedService && (
              <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium">{selectedService.name}</span>
                  <button onClick={() => { setSelectedService(null); setQuery(''); }} className="text-zinc-500 hover:text-zinc-300 text-sm">Clear</button>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-xs uppercase tracking-wider">Select your plan</Label>
                  <div className="grid gap-2">
                    {selectedService.plans.map(plan => (
                      <label
                        key={plan.tier}
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedTier === plan.tier
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : 'border-zinc-700 hover:border-zinc-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="tier"
                            value={plan.tier}
                            checked={selectedTier === plan.tier}
                            onChange={() => handleTierChange(plan.tier)}
                            className="text-emerald-500"
                          />
                          <div>
                            <div className="text-white text-sm font-medium">{plan.tier}</div>
                            <div className="text-zinc-500 text-xs">{plan.features.slice(0, 2).join(' · ')}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-semibold">${plan.monthlyPrice.toFixed(2)}/mo</div>
                          {plan.annualPrice && (
                            <div className="text-emerald-400 text-xs">${(plan.annualPrice / 12).toFixed(2)}/mo annual</div>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleAddSubscription}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  Add {selectedService.name}
                </Button>
              </div>
            )}

            {/* Not found — add as custom from search */}
            {query.trim().length >= 2 && searchResults.length === 0 && !selectedService && (
              <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4 space-y-3">
                <p className="text-zinc-400 text-sm">Not in our database — add it manually:</p>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      placeholder="Monthly price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={customPrice}
                      onChange={e => setCustomPrice(e.target.value)}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
                    />
                  </div>
                  <Button onClick={handleAddSubscription} className="bg-emerald-500 hover:bg-emerald-600 text-white">
                    Add &quot;{query.trim()}&quot;
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Custom subscription */}
        <Card className="rounded-xl border border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg">Add Custom Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                placeholder="Service name (e.g. 'Company VPN')"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                className="flex-1 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-emerald-500"
              />
              <Input
                placeholder="$/month"
                type="number"
                min="0"
                step="0.01"
                value={customMonthlyPrice}
                onChange={e => setCustomMonthlyPrice(e.target.value)}
                className="w-32 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
              />
              <Button
                onClick={handleAddCustom}
                disabled={!customName.trim()}
                className="bg-zinc-700 hover:bg-zinc-600 text-white disabled:opacity-40"
              >
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscription list */}
        {userSubs.length > 0 && (
          <Card className="rounded-xl border border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg">Your Subscriptions</CardTitle>
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  ${monthlyTotal.toFixed(2)}/month total
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {userSubs.map(sub => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between py-3 px-4 rounded-lg bg-zinc-800 border border-zinc-700"
                >
                  <div>
                    <div className="text-white font-medium">{sub.name}</div>
                    {sub.tier && <div className="text-zinc-500 text-xs">{sub.tier}</div>}
                    {sub.isCustom && <div className="text-zinc-600 text-xs">Custom</div>}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-emerald-400 font-semibold">${sub.monthlyPrice.toFixed(2)}/mo</span>
                    <button
                      onClick={() => handleRemoveSub(sub.id)}
                      className="text-zinc-600 hover:text-red-400 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Credit cards */}
        <Card className="rounded-xl border border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg">Your Credit Cards</CardTitle>
            <p className="text-zinc-400 text-sm mt-1">Select the cards you carry to find statement credits and perks.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Filter cards..."
              value={cardSearchQuery}
              onChange={e => setCardSearchQuery(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
            />
            <div className="grid sm:grid-cols-2 gap-2">
              {filteredCards.map(card => {
                const isSelected = userCards.some(c => c.id === card.id);
                return (
                  <label
                    key={card.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleCard(card)}
                      className="text-emerald-500"
                    />
                    <span className={`text-sm font-medium ${isSelected ? 'text-emerald-300' : 'text-zinc-300'}`}>
                      {card.name}
                    </span>
                  </label>
                );
              })}
            </div>
            {userCards.length === 0 && (
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 flex items-start gap-3">
                <svg className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-amber-300 text-sm">
                  <span className="font-semibold">Add your credit cards</span> to unlock card perk savings. Many premium cards offer $10-20/month in subscription credits.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statement upload */}
        <Card className="rounded-xl border border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg">Upload Bank Statement <Badge className="ml-2 text-xs bg-zinc-700 text-zinc-400 border-zinc-600">Optional</Badge></CardTitle>
            <p className="text-zinc-400 text-sm mt-1">Upload a PDF or CSV statement to auto-detect subscriptions.</p>
          </CardHeader>
          <CardContent>
            <div
              ref={dropRef}
              onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={e => { e.preventDefault(); setIsDragOver(false); }}
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
                isDragOver
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : 'border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <svg className={`w-10 h-10 mx-auto mb-4 ${isDragOver ? 'text-emerald-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-zinc-400 mb-2">Drag & drop your statement here</p>
              <p className="text-zinc-600 text-sm mb-4">PDF, CSV, or OFX files supported</p>
              <Button variant="outline" className="border-zinc-600 text-zinc-400 hover:bg-zinc-800">
                Browse Files
              </Button>
              <p className="text-zinc-700 text-xs mt-4">Coming soon — statement parsing is in beta</p>
            </div>
          </CardContent>
        </Card>

        {/* Find savings CTA */}
        <div className="sticky bottom-6 z-40">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              {userSubs.length === 0 ? (
                <p className="text-zinc-400">Add at least one subscription to continue.</p>
              ) : (
                <>
                  <p className="text-zinc-400 text-sm">{userSubs.length} subscription{userSubs.length !== 1 ? 's' : ''} · {userCards.length} card{userCards.length !== 1 ? 's' : ''}</p>
                  <p className="text-white font-semibold text-lg">${monthlyTotal.toFixed(2)}/month</p>
                </>
              )}
            </div>
            <Button
              onClick={handleFindSavings}
              disabled={userSubs.length === 0}
              size="lg"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-8 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-emerald-500/20"
            >
              Find My Savings →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
