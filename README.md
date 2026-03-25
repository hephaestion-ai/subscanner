# SubSavvy — Subscription Optimization Engine

**Stop overpaying for subscriptions you don't fully use.**

SubSavvy analyzes your recurring charges, identifies overlapping services, recommends cheaper bundles, and surfaces credit card perks you're leaving on the table — then tells you exactly how much you'll save.

---

## The Problem

The average American household spends **$219/month** on subscriptions (2025 data) — and most don't realize they're paying for overlapping services, missing bundle discounts, or ignoring credit card perks that could cover costs entirely.

## The Solution

SubSavvy is a **savings engine**, not another budget tracker. You connect your bank statement (or manually add subscriptions), and the app:

1. **Detects** all recurring subscription charges
2. **Matches** them against our pricing database (50+ services, 150+ plan tiers)
3. **Recommends** bundles, plan downgrades, card perks, and cancellations
4. **Calculates** exact monthly/annual savings
5. **Monitors** for price changes and new deals (optional ongoing service)

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | Next.js 14+ (App Router) | SSR, great DX, Vercel-native |
| **Hosting** | Vercel | Zero-config deploys, edge functions, analytics |
| **Database** | PostgreSQL (Neon or Supabase) | Relational data, good for subscription/plan modeling |
| **Auth** | Phone SMS (via Twilio Verify) | Frictionless — no passwords, no email confirmation |
| **Statement Parsing** | Google Gemini Flash | Fast, cheap, accurate extraction of subscription charges from bank/CC statements |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid UI development, consistent design system |
| **Payments** | Stripe | For the monitoring subscription ($2/mo) |

---

## MVP Features (v1.0)

### Core Flow
1. **Sign up** via phone number (SMS code)
2. **Upload bank/credit card statement** (PDF or CSV)
3. **AI parses** recurring charges using Gemini Flash
4. **Dashboard shows:**
   - All detected subscriptions with current costs
   - Total monthly/annual spend
   - Personalized savings recommendations
   - Bundle suggestions with exact savings amounts
   - Credit card perks they may be eligible for

### Savings Engine
- **Bundle optimizer** — finds the cheapest combination of bundles to cover your services
- **Plan downgrade detector** — flags Premium plans where Basic would suffice (based on usage patterns if available)
- **Card perk matcher** — cross-references your credit cards with available streaming credits
- **Overlap finder** — identifies redundant services (e.g., YouTube Music + Spotify, Hulu + Disney+ bought separately vs bundle)
- **Annual vs monthly** — flags services where annual billing saves money

### Data
- 50+ subscription services with all plan tiers and pricing
- 25+ bundles and credit card perks
- Pricing verified and updated regularly

---

## Monetization Model

### Primary: Success Fee
- **Free** to scan and see recommendations
- **One-time fee** of **$3-5** to unlock the full optimization report with step-by-step switch instructions
- Only charged when we find **real savings** (minimum $10/month in identified savings)

### Secondary: Ongoing Monitoring ($2/month)
- Price change alerts (we notify you before your bill goes up)
- New bundle/deal alerts relevant to your stack
- Monthly savings report
- Re-optimization when pricing changes
- Cancel anytime, no commitment

### Future
- Affiliate revenue from bundle/service sign-up links
- Enterprise/family plans
- API for fintech integrations

---

## Data Architecture

### `/data/subscriptions.json`
The core pricing database. Each subscription service includes:
- Unique ID, name, category
- All available plan tiers with monthly/annual pricing
- Plan features (screens, quality, ads, etc.)
- Last verified date

**Categories:** `video_streaming`, `music_streaming`, `live_tv`, `sports_streaming`, `audiobooks`, `reading`, `cloud_storage`, `productivity`, `news`, `vpn`, `password_manager`, `fitness`, `wellness`, `meal_kit`, `ai_tools`, `creative_tools`, `gaming`, `shopping`

### `/data/bundles.json`
Bundles and credit card perks:
- **Bundles** (`type: "bundle"`) — multi-service packages with pricing and savings vs individual
- **Card Perks** (`type: "card_perk"`) — credit card benefits that offset subscription costs

Each includes referenced service IDs, conditions, and savings calculations.

---

## Data Update Strategy

### Monthly Automated Refresh
- Cron job runs on the 1st of each month
- Scrapes official pricing pages for all tracked services
- Flags any price changes for manual review
- Updates `lastVerified` dates

### Event-Driven Updates
- Price hike announcements trigger immediate updates
- New bundle launches added within 48 hours
- Credit card perk changes tracked via partner feeds

### Manual Verification
- Full manual audit quarterly
- Community-reported discrepancies investigated within 24 hours
- All prices sourced from official service websites

---

## Project Structure

```
apps/subsavvy/
├── README.md              ← This file
├── data/
│   ├── subscriptions.json ← 50+ services, 150+ plan tiers
│   └── bundles.json       ← 25+ bundles & card perks
├── src/
│   ├── app/               ← Next.js App Router pages
│   ├── components/        ← React components
│   ├── lib/
│   │   ├── optimizer.ts   ← Bundle optimization algorithm
│   │   ├── parser.ts      ← Gemini Flash statement parser
│   │   ├── matcher.ts     ← Subscription detection/matching
│   │   └── db.ts          ← Database queries
│   └── types/             ← TypeScript interfaces
├── prisma/
│   └── schema.prisma      ← Database schema
└── public/                ← Static assets
```

---

## Key Algorithms

### Bundle Optimizer
Given a user's set of subscriptions, find the minimum-cost combination of:
- Individual plans
- Multi-service bundles
- Credit card perks

This is essentially a **weighted set cover problem** — NP-hard in general, but with ~50 services and ~25 bundles, brute-force or greedy approaches work fine.

### Statement Parser (Gemini Flash)
Prompt engineering for:
- Identifying recurring charges vs one-time purchases
- Matching merchant names to known subscription services (e.g., "SPOTIFY USA" → `spotify`)
- Extracting charge amounts and frequencies
- Handling partial-month charges and prorated amounts

---

## Getting Started (Development)

```bash
# Clone and install
cd apps/subsavvy
npm install

# Set up environment
cp .env.example .env.local
# Add: DATABASE_URL, TWILIO_*, GOOGLE_AI_KEY, STRIPE_*

# Run locally
npm run dev
```

---

## Status

- [x] Pricing dataset (subscriptions.json) — 50+ services
- [x] Bundles & card perks dataset (bundles.json) — 25+ entries
- [ ] Next.js app scaffolding
- [ ] Database schema
- [ ] Statement parser (Gemini Flash)
- [ ] Bundle optimizer algorithm
- [ ] SMS auth flow
- [ ] Dashboard UI
- [ ] Stripe integration
- [ ] Deployment to Vercel
