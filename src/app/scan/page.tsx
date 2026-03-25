'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { runOptimizer } from '@/lib/optimizer';
import { saveSubs, saveCards, saveResults } from '@/lib/store';
import { subscriptions as ALL_SUBS } from '@/lib/data';
import type { UserSubscription, UserCard } from '@/types';

let idCounter = 0;
function generateId() {
  return `sub_${Date.now()}_${++idCounter}`;
}

interface ServiceConfig {
  serviceId: string;
  displayName: string;
  emoji: string;
  tierFilter?: string[];
}

interface StepConfig {
  title: string;
  subtitle: string;
  icon: string;
  services: ServiceConfig[];
}

const SUB_STEPS: StepConfig[] = [
  {
    title: 'Streaming Services',
    subtitle: 'Video on demand and live TV',
    icon: '📺',
    services: [
      { serviceId: 'netflix', displayName: 'Netflix', emoji: '🎬' },
      { serviceId: 'hulu', displayName: 'Hulu', emoji: '📺' },
      { serviceId: 'disney_plus', displayName: 'Disney+', emoji: '✨' },
      { serviceId: 'max', displayName: 'Max / HBO', emoji: '🎭' },
      { serviceId: 'paramount_plus', displayName: 'Paramount+', emoji: '⭐' },
      { serviceId: 'peacock', displayName: 'Peacock', emoji: '🦚' },
      { serviceId: 'apple_tv_plus', displayName: 'Apple TV+', emoji: '🍎' },
      { serviceId: 'amazon_prime_video', displayName: 'Prime Video', emoji: '📦' },
      { serviceId: 'youtube_premium', displayName: 'YouTube Premium', emoji: '▶️' },
      { serviceId: 'crunchyroll', displayName: 'Crunchyroll', emoji: '🍜' },
      { serviceId: 'discovery_plus', displayName: 'Discovery+', emoji: '🌍' },
      { serviceId: 'espn_plus', displayName: 'ESPN+', emoji: '🏈' },
      { serviceId: 'dazn', displayName: 'DAZN', emoji: '⚽' },
    ],
  },
  {
    title: 'Music & Podcasts',
    subtitle: 'Streaming audio, music, and audiobooks',
    icon: '🎵',
    services: [
      { serviceId: 'spotify', displayName: 'Spotify', emoji: '🎵' },
      { serviceId: 'apple_music', displayName: 'Apple Music', emoji: '🎧' },
      { serviceId: 'youtube_music', displayName: 'YouTube Music', emoji: '🎼' },
      { serviceId: 'tidal', displayName: 'Tidal', emoji: '🌊' },
      { serviceId: 'amazon_music', displayName: 'Amazon Music', emoji: '🎶' },
      { serviceId: 'pandora', displayName: 'Pandora', emoji: '🎸' },
      { serviceId: 'audible', displayName: 'Audible', emoji: '📚' },
    ],
  },
  {
    title: 'Gaming',
    subtitle: 'Game subscriptions and online services',
    icon: '🎮',
    services: [
      { serviceId: 'xbox_game_pass', displayName: 'Xbox Game Pass', emoji: '🎮' },
      { serviceId: 'playstation_plus', displayName: 'PlayStation Plus', emoji: '🕹️' },
      { serviceId: 'apple_arcade', displayName: 'Apple Arcade', emoji: '🍎' },
      { serviceId: 'nintendo_switch_online', displayName: 'Nintendo Switch Online', emoji: '🎯' },
    ],
  },
  {
    title: 'News & Reading',
    subtitle: 'Journalism, books, and digital publications',
    icon: '📰',
    services: [
      { serviceId: 'nyt', displayName: 'NY Times', emoji: '📰' },
      { serviceId: 'wsj', displayName: 'Wall Street Journal', emoji: '📈' },
      { serviceId: 'wapo', displayName: 'Washington Post', emoji: '🏛️' },
      { serviceId: 'the_athletic', displayName: 'The Athletic', emoji: '🏟️' },
      { serviceId: 'apple_news_plus', displayName: 'Apple News+', emoji: '🍎' },
      { serviceId: 'kindle_unlimited', displayName: 'Kindle Unlimited', emoji: '📖' },
    ],
  },
  {
    title: 'Productivity & Cloud',
    subtitle: 'Office apps, storage, and tools',
    icon: '☁️',
    services: [
      { serviceId: 'microsoft_365', displayName: 'Microsoft 365', emoji: '💼' },
      { serviceId: 'google_one', displayName: 'Google One', emoji: '🔵' },
      { serviceId: 'icloud_plus', displayName: 'iCloud+', emoji: '☁️' },
      { serviceId: 'dropbox', displayName: 'Dropbox', emoji: '📁' },
      { serviceId: 'notion', displayName: 'Notion', emoji: '📝' },
    ],
  },
  {
    title: 'Fitness & Wellness',
    subtitle: 'Workouts, meditation, and health apps',
    icon: '💪',
    services: [
      { serviceId: 'peloton', displayName: 'Peloton', emoji: '🚴' },
      { serviceId: 'strava', displayName: 'Strava', emoji: '🏃' },
      { serviceId: 'planet_fitness', displayName: 'Planet Fitness', emoji: '🏋️' },
      { serviceId: 'apple_fitness_plus', displayName: 'Apple Fitness+', emoji: '🍎' },
      { serviceId: 'calm', displayName: 'Calm', emoji: '🧘' },
      { serviceId: 'headspace', displayName: 'Headspace', emoji: '🌟' },
    ],
  },
  {
    title: 'AI Tools',
    subtitle: 'AI assistants and creative tools',
    icon: '🤖',
    services: [
      { serviceId: 'chatgpt_plus', displayName: 'ChatGPT', emoji: '🤖' },
      { serviceId: 'claude_pro', displayName: 'Claude', emoji: '🧠' },
      { serviceId: 'github_copilot', displayName: 'GitHub Copilot', emoji: '💻' },
      { serviceId: 'midjourney', displayName: 'Midjourney', emoji: '🎨' },
    ],
  },
  {
    title: 'Shopping & Delivery',
    subtitle: 'Memberships and delivery subscriptions',
    icon: '🛒',
    services: [
      {
        serviceId: 'amazon_prime_video',
        displayName: 'Amazon Prime',
        emoji: '📦',
        tierFilter: ['Amazon Prime (includes Video)'],
      },
      { serviceId: 'walmart_plus', displayName: 'Walmart+', emoji: '🏪' },
      { serviceId: 'costco', displayName: 'Costco', emoji: '🏬' },
      { serviceId: 'instacart_plus', displayName: 'Instacart+', emoji: '🛒' },
    ],
  },
  {
    title: 'VPN & Security',
    subtitle: 'Privacy, VPN, and password managers',
    icon: '🔒',
    services: [
      { serviceId: 'nordvpn', displayName: 'NordVPN', emoji: '🛡️' },
      { serviceId: 'expressvpn', displayName: 'ExpressVPN', emoji: '⚡' },
      { serviceId: 'surfshark', displayName: 'Surfshark', emoji: '🦈' },
      { serviceId: '1password', displayName: '1Password', emoji: '🔐' },
      { serviceId: 'bitwarden', displayName: 'Bitwarden', emoji: '🔑' },
    ],
  },
];

const CARD_OPTIONS = [
  { id: 'amex_platinum', name: 'Amex Platinum', emoji: '💳' },
  { id: 'chase_sapphire_reserve', name: 'Chase Sapphire Reserve', emoji: '💎' },
  { id: 'chase_sapphire_preferred', name: 'Chase Sapphire Preferred', emoji: '🔷' },
  { id: 'capital_one_venture_x', name: 'Capital One Venture X', emoji: '✈️' },
  { id: 'amex_gold', name: 'Amex Gold', emoji: '🥇' },
  { id: 'amex_blue_cash_preferred', name: 'Amex Blue Cash Preferred', emoji: '🔵' },
  { id: 'capital_one_savorone', name: 'Capital One SavorOne', emoji: '🍽️' },
  { id: 'citi_double_cash', name: 'Citi Double Cash', emoji: '💰' },
  { id: 'mastercard_black_card', name: 'Mastercard Black Card', emoji: '⬛' },
  { id: 'us_bank_cash_plus', name: 'US Bank Cash+', emoji: '🏦' },
];

const TOTAL_STEPS = 10; // 9 subscription categories + 1 credit cards

// Build a lookup map for subscription data
const SUB_MAP = new Map(ALL_SUBS.map(s => [s.id, s]));

type SelectionMap = Record<string, { tier: string; monthlyPrice: number }>;

export default function ScanPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0); // 0-indexed
  const [selections, setSelections] = useState<SelectionMap>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());

  const isCardStep = currentStep === TOTAL_STEPS - 1;
  const stepConfig = !isCardStep ? SUB_STEPS[currentStep] : null;

  const stepSelectionCount = useMemo(() => {
    if (isCardStep) return selectedCards.size;
    if (!stepConfig) return 0;
    return stepConfig.services.filter(s => selections[s.serviceId] !== undefined).length;
  }, [isCardStep, stepConfig, selections, selectedCards]);

  const totalSelectionCount = Object.keys(selections).length;
  const monthlyTotal = Object.values(selections).reduce((sum, v) => sum + v.monthlyPrice, 0);

  function getPlansForService(cfg: ServiceConfig) {
    const sub = SUB_MAP.get(cfg.serviceId);
    if (!sub) return [];
    const plans = sub.plans;
    if (cfg.tierFilter) {
      return plans.filter(p => cfg.tierFilter!.includes(p.tier));
    }
    return plans;
  }

  function getCheapestPaidTier(cfg: ServiceConfig) {
    const plans = getPlansForService(cfg);
    const paidPlans = plans.filter(p => p.monthlyPrice > 0);
    const cheapest = paidPlans.length > 0 ? paidPlans[0] : plans[0];
    return cheapest ?? null;
  }

  function handleCardTap(cfg: ServiceConfig) {
    const isSelected = cfg.serviceId in selections;
    if (isSelected) {
      // Deselect
      setSelections(prev => {
        const next = { ...prev };
        delete next[cfg.serviceId];
        return next;
      });
      if (expandedId === cfg.serviceId) setExpandedId(null);
    } else {
      // Select with cheapest paid tier
      const cheapest = getCheapestPaidTier(cfg);
      if (!cheapest) return;
      setSelections(prev => ({
        ...prev,
        [cfg.serviceId]: { tier: cheapest.tier, monthlyPrice: cheapest.monthlyPrice },
      }));
      setExpandedId(cfg.serviceId);
    }
  }

  function handleTierSelect(serviceId: string, tier: string, price: number) {
    setSelections(prev => ({
      ...prev,
      [serviceId]: { tier, monthlyPrice: price },
    }));
  }

  function handleToggleCard(cardId: string) {
    setSelectedCards(prev => {
      const next = new Set(prev);
      if (next.has(cardId)) next.delete(cardId);
      else next.add(cardId);
      return next;
    });
  }

  function handleNext() {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStep(s => s + 1);
      setExpandedId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleFindSavings();
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep(s => s - 1);
      setExpandedId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleFindSavings() {
    const userSubs: UserSubscription[] = Object.entries(selections).map(([serviceId, sel]) => {
      const sub = SUB_MAP.get(serviceId);
      return {
        id: generateId(),
        serviceId,
        name: sub?.name ?? serviceId,
        tier: sel.tier,
        monthlyPrice: sel.monthlyPrice,
        isCustom: false,
      };
    });

    const userCards: UserCard[] = Array.from(selectedCards).map(id => {
      const card = CARD_OPTIONS.find(c => c.id === id);
      return { id, name: card?.name ?? id };
    });

    const results = runOptimizer(userSubs, userCards);
    saveSubs(userSubs);
    saveCards(userCards);
    saveResults(results);
    router.push('/results');
  }

  const isLastStep = currentStep === TOTAL_STEPS - 1;
  const progressPercent = ((currentStep + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-36">
      {/* Nav */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="font-bold text-white">SubScanner</span>
          </Link>
          {totalSelectionCount > 0 && (
            <span className="text-zinc-400 text-sm">
              <span className="text-emerald-400 font-semibold">${monthlyTotal.toFixed(2)}/mo</span>
              <span className="text-zinc-600 mx-1">·</span>
              <span className="text-zinc-300">{totalSelectionCount} selected</span>
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-zinc-800">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 pt-8">
        {/* Step header */}
        <div className="mb-6">
          <div className="text-xs font-medium text-zinc-500 uppercase tracking-widest mb-2">
            Step {currentStep + 1} of {TOTAL_STEPS}
          </div>

          {currentStep === 0 ? (
            <>
              <h1 className="text-2xl font-bold text-white mb-1">
                Let&apos;s find what you&apos;re paying for
              </h1>
              <p className="text-zinc-400">
                Select everything you subscribe to. We&apos;ll do the rest.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <span>{isCardStep ? '💳' : stepConfig?.icon}</span>
                <span>{isCardStep ? 'Credit Cards' : stepConfig?.title}</span>
              </h1>
              <p className="text-zinc-400 mt-1 text-sm">
                {isCardStep
                  ? 'Which cards do you carry? We\'ll find your statement credits and perks.'
                  : stepConfig?.subtitle}
              </p>
            </>
          )}

          {currentStep === 0 && (
            <h2 className="text-xl font-semibold text-white mt-4 flex items-center gap-2">
              <span>{stepConfig?.icon}</span>
              <span>{stepConfig?.title}</span>
            </h2>
          )}
        </div>

        {/* Subscription category grid */}
        {!isCardStep && stepConfig && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {stepConfig.services.map(cfg => {
              const sel = selections[cfg.serviceId];
              const isSelected = sel !== undefined;
              const isExpanded = expandedId === cfg.serviceId && isSelected;
              const plans = getPlansForService(cfg);

              return (
                <div key={cfg.serviceId} className="flex flex-col">
                  {/* Service card */}
                  <button
                    onClick={() => handleCardTap(cfg)}
                    className={`relative flex flex-col items-start gap-1 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500 hover:bg-zinc-800'
                    } ${isExpanded ? 'rounded-b-none border-b-0' : ''}`}
                  >
                    {/* Checkmark */}
                    {isSelected && (
                      <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}

                    <span className="text-2xl leading-none">{cfg.emoji}</span>
                    <span className={`text-sm font-semibold leading-tight pr-5 ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                      {cfg.displayName}
                    </span>
                    {isSelected && (
                      <span className="text-xs text-emerald-400 font-medium mt-0.5">
                        {sel.tier} · ${sel.monthlyPrice.toFixed(2)}/mo
                      </span>
                    )}
                  </button>

                  {/* Inline tier picker — expands below the card */}
                  {isExpanded && plans.length > 1 && (
                    <div className="border-2 border-t-0 border-emerald-500 bg-zinc-900 rounded-b-xl px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {plans.map(plan => {
                          const isActiveTier = sel.tier === plan.tier;
                          return (
                            <button
                              key={plan.tier}
                              onClick={() => handleTierSelect(cfg.serviceId, plan.tier, plan.monthlyPrice)}
                              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                isActiveTier
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                              }`}
                            >
                              {plan.tier}
                              {plan.monthlyPrice > 0 && (
                                <span className={`ml-1 ${isActiveTier ? 'text-emerald-100' : 'text-zinc-500'}`}>
                                  ${plan.monthlyPrice}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Credit cards grid */}
        {isCardStep && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CARD_OPTIONS.map(card => {
              const isSelected = selectedCards.has(card.id);
              return (
                <button
                  key={card.id}
                  onClick={() => handleToggleCard(card.id)}
                  className={`relative flex flex-col items-start gap-1 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500 hover:bg-zinc-800'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  <span className="text-2xl leading-none">{card.emoji}</span>
                  <span className={`text-sm font-semibold leading-tight pr-5 ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                    {card.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950 border-t border-zinc-800 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          {/* Left: back + count */}
          <div className="flex items-center gap-3">
            {currentStep > 0 && (
              <button
                onClick={handleBack}
                className="text-zinc-400 hover:text-white text-sm transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
            )}
            <span className="text-zinc-500 text-sm">
              {stepSelectionCount > 0 ? (
                <span className="text-zinc-300">
                  <span className="text-emerald-400 font-semibold">{stepSelectionCount}</span> selected this step
                </span>
              ) : (
                <span className="text-zinc-600">None selected</span>
              )}
            </span>
          </div>

          {/* Right: skip or next/finish */}
          <div className="flex items-center gap-2">
            {stepSelectionCount === 0 && !isLastStep && (
              <button
                onClick={handleNext}
                className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors px-3 py-2"
              >
                Skip
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={isLastStep && totalSelectionCount === 0}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                isLastStep
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed'
                  : stepSelectionCount > 0
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/25'
                  : 'bg-zinc-700 hover:bg-zinc-600 text-zinc-300'
              }`}
            >
              {isLastStep ? (
                <span className="flex items-center gap-1.5">
                  Find Savings
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  Next
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
