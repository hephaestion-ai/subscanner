import { bundles, getSubscriptionById } from './data';
import type { UserSubscription, UserCard, SavingsResult, Recommendation, Bundle } from '@/types';

export function runOptimizer(
  userSubs: UserSubscription[],
  userCards: UserCard[]
): SavingsResult {
  const recommendations: Recommendation[] = [];
  const currentMonthlyTotal = userSubs.reduce((sum, s) => sum + s.monthlyPrice, 0);

  const serviceIds = new Set(userSubs.filter(s => s.serviceId).map(s => s.serviceId as string));
  const cardIds = new Set(userCards.map(c => c.id));

  // 1. Bundle opportunities
  const bundleOpps = (bundles as Bundle[]).filter(b => b.type === 'bundle' && b.included_services);
  for (const bundle of bundleOpps) {
    const services = bundle.included_services ?? [];
    const matchingServices = services.filter(sid => serviceIds.has(sid));
    if (matchingServices.length >= 2 && bundle.monthlySavings && bundle.monthlySavings > 0) {
      const userCurrentCost = userSubs
        .filter(s => s.serviceId && services.includes(s.serviceId))
        .reduce((sum, s) => sum + s.monthlyPrice, 0);
      const potentialSavings = userCurrentCost - (bundle.monthlyPrice ?? 0);
      if (potentialSavings > 0) {
        recommendations.push({
          type: 'bundle',
          title: `Switch to ${bundle.name}`,
          description: `You're paying separately for ${matchingServices.map(sid => getSubscriptionById(sid)?.name ?? sid).join(' and ')}. Bundling saves you $${potentialSavings.toFixed(2)}/month.`,
          monthlySavings: potentialSavings,
          annualSavings: potentialSavings * 12,
          bundleId: bundle.id,
          affectedServiceIds: matchingServices,
          actionItems: [
            `Go to ${bundle.name} website and sign up for the bundle`,
            `Cancel your individual ${matchingServices.map(sid => getSubscriptionById(sid)?.name ?? sid).join(' and ')} subscriptions`,
            `Save $${(potentialSavings * 12).toFixed(2)}/year`,
          ],
        });
      }
    }
  }

  // 2. Card perks — use actual data fields: card, creditAmount, eligible_services
  const cardPerks = (bundles as Bundle[]).filter(b => b.type === 'card_perk');
  for (const perk of cardPerks) {
    const covered = perk.eligible_services ?? [];
    const matchingUserSubs = userSubs.filter(s => s.serviceId && covered.includes(s.serviceId));

    // Check if user has the relevant card
    const cardMatches = cardIds.size === 0 || (perk.card &&
      Array.from(cardIds).some(cid =>
        perk.card?.toLowerCase().includes(cid.replace(/_/g, ' ').toLowerCase().split(' ')[0])
      ));

    const savings = perk.creditAmount ?? (perk.annualCreditTotal ? perk.annualCreditTotal / 12 : 0);

    if (matchingUserSubs.length > 0 && cardMatches && savings > 0) {
      recommendations.push({
        type: 'card_perk',
        title: `Use ${perk.card} perk`,
        description: `Your ${perk.card} covers ${matchingUserSubs.map(s => s.name).join(', ')} — save $${savings.toFixed(2)}/month.`,
        monthlySavings: savings,
        annualSavings: savings * 12,
        affectedServiceIds: covered,
        actionItems: [
          `Log into your ${perk.card} account`,
          `Activate the ${matchingUserSubs.map(s => s.name).join('/')} credit in your card benefits`,
          perk.conditions ?? 'Enroll to receive monthly statement credit',
        ],
      });
    }
  }

  // 3. Annual vs monthly savings
  for (const userSub of userSubs) {
    if (!userSub.serviceId) continue;
    const service = getSubscriptionById(userSub.serviceId);
    if (!service) continue;
    const matchingPlan = service.plans.find(p => p.tier === userSub.tier);
    if (matchingPlan?.annualPrice && matchingPlan.monthlyPrice) {
      const annualEquivalentMonthly = matchingPlan.annualPrice / 12;
      const savings = matchingPlan.monthlyPrice - annualEquivalentMonthly;
      if (savings >= 1) {
        recommendations.push({
          type: 'annual',
          title: `Pay ${service.name} annually`,
          description: `Switch to annual billing for ${service.name} and save $${savings.toFixed(2)}/month ($${(savings * 12).toFixed(2)}/year).`,
          monthlySavings: savings,
          annualSavings: savings * 12,
          affectedServiceIds: [userSub.serviceId],
          actionItems: [
            `Go to ${service.name} account settings`,
            `Switch billing to Annual plan ($${matchingPlan.annualPrice}/year)`,
            `Save $${(savings * 12).toFixed(2)} compared to monthly billing`,
          ],
        });
      }
    }
  }

  // 4. Duplicate/overlapping streaming services
  const videoSubs = userSubs.filter(s => {
    if (!s.serviceId) return false;
    const service = getSubscriptionById(s.serviceId);
    return service?.category === 'video_streaming';
  });
  if (videoSubs.length >= 3) {
    recommendations.push({
      type: 'duplicate',
      title: 'Too many streaming services',
      description: `You have ${videoSubs.length} video streaming services. Consider consolidating — the average household watches content from 2-3 platforms.`,
      monthlySavings: videoSubs.slice(-1)[0].monthlyPrice,
      annualSavings: videoSubs.slice(-1)[0].monthlyPrice * 12,
      affectedServiceIds: videoSubs.map(s => s.serviceId as string),
      actionItems: [
        'Review which services you actually watch regularly',
        `Consider canceling ${videoSubs.slice(-1)[0].name} if you use it least`,
        'Many platforms rotate their content — you could cancel and re-subscribe seasonally',
      ],
    });
  }

  const totalMonthlySavings = recommendations.reduce((sum, r) => sum + r.monthlySavings, 0);

  return {
    currentMonthlyTotal,
    potentialMonthlyTotal: Math.max(0, currentMonthlyTotal - totalMonthlySavings),
    monthlySavings: totalMonthlySavings,
    annualSavings: totalMonthlySavings * 12,
    recommendations,
  };
}

// ── New optimizer used by the /scan → /results flow ──────────────────────────

import type { ScanUserSubscription, OptimizationResult } from '@/types';

export function optimizeSubscriptions(
  userSubs: ScanUserSubscription[],
  creditCards: string[]
): OptimizationResult {
  const newRecs: Recommendation[] = [];

  const currentMonthlySpend = userSubs.reduce((sum, sub) => {
    if (sub.billingCycle === 'annual' && sub.annualPrice) {
      return sum + sub.annualPrice / 12;
    }
    return sum + sub.monthlyPrice;
  }, 0);

  const userServiceIds = new Set(userSubs.map((s) => s.serviceId));

  // 1. Bundle recommendations
  for (const bundle of bundles as Bundle[]) {
    if (bundle.type !== 'bundle') continue;
    const included = bundle.included_services ?? [];
    const matchCount = included.filter((id) => userServiceIds.has(id)).length;
    if (matchCount >= 2) {
      const currentCostForServices = userSubs
        .filter((s) => included.includes(s.serviceId))
        .reduce((sum, s) => {
          if (s.billingCycle === 'annual' && s.annualPrice) return sum + s.annualPrice / 12;
          return sum + s.monthlyPrice;
        }, 0);

      const bundlePrice = bundle.monthlyPrice ?? 0;
      const savings = currentCostForServices - bundlePrice;
      if (savings > 0) {
        const serviceNames = userSubs
          .filter((s) => included.includes(s.serviceId))
          .map((s) => s.serviceName);
        newRecs.push({
          type: 'bundle',
          title: `Switch to ${bundle.name}`,
          description: `Bundle ${serviceNames.join(', ')} for $${bundlePrice}/mo instead of $${currentCostForServices.toFixed(2)}/mo`,
          monthlySavings: savings,
          annualSavings: savings * 12,
          action: `Subscribe to ${bundle.name} at $${bundlePrice}/mo`,
          priority: savings > 10 ? 'high' : savings > 5 ? 'medium' : 'low',
          services: included,
        });
      }
    }
  }

  // 2. Credit card perk recommendations
  for (const perk of bundles as Bundle[]) {
    if (perk.type !== 'card_perk') continue;
    if (!perk.card) continue;

    const cardName = perk.card.toLowerCase();
    const userHasCard = creditCards.some(
      (c) => c.toLowerCase().includes(cardName) || cardName.includes(c.toLowerCase())
    );
    if (!userHasCard) continue;

    const monthlyValue =
      perk.creditAmount ??
      (perk.annualCreditTotal != null ? perk.annualCreditTotal / 12 : null);
    if (!monthlyValue) continue;

    const serviceIds = perk.eligible_services ?? [];
    const userPaysForService = userSubs.some((s) => serviceIds.includes(s.serviceId));
    if (userPaysForService || serviceIds.length === 0) {
      newRecs.push({
        type: 'card_perk',
        title: `Use your ${perk.card} perk`,
        description:
          perk.notes ??
          `Your ${perk.card} includes a $${monthlyValue.toFixed(2)}/mo credit for streaming services`,
        monthlySavings: monthlyValue,
        annualSavings: monthlyValue * 12,
        action: `Activate the ${perk.card} — ${perk.name} benefit`,
        priority: monthlyValue > 10 ? 'high' : 'medium',
      });
    }
  }

  // 3. Annual vs monthly savings
  for (const sub of userSubs) {
    if (sub.billingCycle === 'monthly' && sub.annualPrice) {
      const monthlyEquivalent = sub.annualPrice / 12;
      const savings = sub.monthlyPrice - monthlyEquivalent;
      if (savings > 0) {
        newRecs.push({
          type: 'annual_discount',
          title: `Pay annually for ${sub.serviceName}`,
          description: `Switch from $${sub.monthlyPrice}/mo to $${sub.annualPrice}/yr (saves $${(savings * 12).toFixed(0)}/year)`,
          monthlySavings: savings,
          annualSavings: savings * 12,
          action: `Switch ${sub.serviceName} to annual billing`,
          priority: savings > 5 ? 'high' : 'medium',
          services: [sub.serviceId],
        });
      }
    }
  }

  // 4. Redundancy detection
  const videoServices = userSubs.filter((s) =>
    [
      'netflix', 'hulu', 'disney_plus', 'max', 'paramount_plus',
      'peacock', 'apple_tv_plus', 'amazon_prime_video', 'youtube_premium',
    ].includes(s.serviceId)
  );
  if (videoServices.length > 4) {
    const cheapest = [...videoServices]
      .sort((a, b) => a.monthlyPrice - b.monthlyPrice)
      .slice(0, videoServices.length - 4);
    const potentialSavings = cheapest.reduce((sum, s) => sum + s.monthlyPrice, 0);
    if (potentialSavings > 0) {
      newRecs.push({
        type: 'redundancy',
        title: `You have ${videoServices.length} video streaming services`,
        description: `Consider canceling ${cheapest.map((s) => s.serviceName).join(', ')} — most content libraries overlap significantly`,
        monthlySavings: potentialSavings,
        annualSavings: potentialSavings * 12,
        action: `Evaluate canceling overlapping streaming services`,
        priority: 'medium',
        services: cheapest.map((s) => s.serviceId),
      });
    }
  }

  newRecs.sort((a, b) => b.monthlySavings - a.monthlySavings);

  const totalMonthlySavings = Math.min(
    newRecs.reduce((sum, r) => sum + r.monthlySavings, 0),
    currentMonthlySpend * 0.6
  );

  return {
    currentMonthlySpend,
    currentAnnualSpend: currentMonthlySpend * 12,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    recommendations: newRecs,
  };
}
