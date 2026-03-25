export interface Plan {
  tier: string;
  monthlyPrice: number;
  annualPrice: number | null;
  features: string[];
}

export interface Subscription {
  id: string;
  name: string;
  category: string;
  website: string;
  plans: Plan[];
  lastVerified: string;
}

export interface Bundle {
  id: string;
  name: string;
  type: 'bundle' | 'card_perk';
  // Bundle fields
  included_services?: string[];
  included_tiers?: Record<string, string>;
  monthlyPrice?: number;
  individualMonthlyTotal?: number;
  monthlySavings?: number;
  conditions?: string;
  lastVerified?: string;
  // Card perk fields
  card?: string;
  annualFee?: number | null;
  creditAmount?: number | null;
  creditFrequency?: string | null;
  annualCreditTotal?: number | null;
  eligible_services?: string[];
  notes?: string;
}

export interface UserSubscription {
  id: string;
  serviceId: string | null;
  name: string;
  tier: string | null;
  monthlyPrice: number;
  isCustom: boolean;
}

export interface UserCard {
  id: string;
  name: string;
}

export interface SavingsResult {
  currentMonthlyTotal: number;
  potentialMonthlyTotal: number;
  monthlySavings: number;
  annualSavings: number;
  recommendations: Recommendation[];
}

export interface Recommendation {
  type: 'bundle' | 'card_perk' | 'annual' | 'duplicate' | 'downgrade' | 'annual_discount' | 'redundancy';
  title: string;
  description: string;
  monthlySavings: number;
  annualSavings: number;
  // New fields for /scan flow
  action?: string;
  priority?: 'high' | 'medium' | 'low';
  services?: string[];
  // Legacy fields
  actionItems?: string[];
  bundleId?: string;
  affectedServiceIds?: string[];
}

// New-flow types for /scan → /results

export interface ScanUserSubscription {
  serviceId: string;
  serviceName: string;
  tier: string;
  monthlyPrice: number;
  annualPrice: number | null;
  billingCycle: 'monthly' | 'annual';
}

export interface ScanState {
  selectedSubscriptions: ScanUserSubscription[];
  creditCards: string[];
  additionalNotes: string;
}

export interface OptimizationResult {
  currentMonthlySpend: number;
  currentAnnualSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  recommendations: Recommendation[];
}
