# NTT DATA SAP Market Analysis Dashboard

## Overview
Comprehensive SAP market analysis dashboard for NTT DATA Business Solutions, focused on Large Enterprise (LE) clients across Singapore, Malaysia, Indonesia, and ANZ (Australia/NZ). Filtered to show only SAP install base prospects. Features strategic "outside-in" SAP market analysis with demand mapping, country market sizing in USD, and NTT influenceable revenue with auditable formulas.

## Architecture
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn/UI, Recharts, Wouter routing
- **Backend**: Express.js + TypeScript
- **Data**: Excel files parsed via `xlsx` package + PPTX file parsed via ZIP/XML extraction from `attached_assets/` directory

## Pipeline (9 Stages)
1. Executive Summary (`/`) - Unified overview pulling from Capabilities + Market Analysis + GTM Plan with consistent numbers
2. NTT DATA Capabilities (`/capabilities`) - Strategic capability analysis with CSI, competitive positioning, AI spotlight
3. Existing Customers (`/customers`) - NTT DATA customer base from Mining Meister export
4. AMS Install Base (`/ams-customers`) - NTT AMS customer GTM motion data (397 customers, 271 SAP matched)
5. SAP Prospects (`/prospects`) - SAP install base LE prospects across 4 focus countries
6. SAP Market Analysis (`/market-analysis`) - Outside-in strategic view: demand radar, country market sizing (USD), capability-to-demand mapping, influenceable revenue
7. GTM Plan (`/gtm-plan`) - Go-to-market plan: account tiering, country plays, sales effort model, outreach playbook, quarterly pipeline, ROI
8. Opportunities (`/opportunities`) - Scored/ranked prospects with export capability
9. ABM Targeting (`/abm-targeting`) - Export for Apollo.io and Clay.com workflows

## Data Files
- `SG_Account_Planning_LE_Prospects_-_TAM_2_*.xlsx` (Sheet: "SG Prospects - LE")
- `SAP_LE_SME_Target_Customer_Analysis_-_Malaysia_2_*.xlsx` (Sheet: "LE")
- `ID_Account_Planning_LE_Prospects_-_TAM_v2_2_*.xlsx` (Sheet: "Main")
- `AU_Account_Planning_LE_Prospects_-_TAM.v2_2_*.xlsx` (Sheet: "LE List")
- `Mining_Meister_20260309_NTT_Customers_*.xlsx` (Sheet: "SAPUI5 Export")
- `NTT_AMS_Customer_GTM_Motion_*.pptx` (Slides 7-33: AMS customer data)

## Key Files
- `server/data/parseExcel.ts` - Excel/PPTX parsing, AMS extraction, analytics generation
- `server/routes.ts` - API endpoints (executive-summary, dashboard/summary, prospects, customers, ams-customers, capabilities, capabilities/analysis, market-analysis, market-analysis/strategic, gtm-plan, opportunities)
- `client/src/App.tsx` - Root with sidebar + routing (9 routes)
- `client/src/components/app-sidebar.tsx` - 9-stage pipeline navigation
- `client/src/pages/*.tsx` - All 8 page components

## Data Processing
- **SAP-Only Filter**: All prospects filtered to `sapInstallBase === "Yes"` before any analysis
- **AMS PPTX Parsing**: ZIP/XML extraction from PowerPoint slides, no external PPTX library needed
- **AMS Data**: 397 total AMS customers (271 matched with SAP IB, 126 NTT-unique), contract values in EUR (European format)
- **Country Normalization**: "BU Malaysia" → "Malaysia" in AMS data

## Scoring Methodologies

### Opportunity Score (Prospects — used in Opportunities page)
Migration Target (+40) | Managed Services (+25) | SAP Install Base (+20, all qualify) | Existing NTT Customer (+15) | Revenue >$10B (+10) | Revenue >$1B (+5)
Note: GTM Plan uses a refined 6-factor scoring (see Account Tiering & Scoring below) with continuous revenue + industry + country weights for finer granularity (37 distinct values vs 7)

### Capability Strength Index (CSI) — `/api/capabilities/analysis`
Per service area: `CSI = (marketDemand/max × 0.4) + (existingBase/max × 0.3) + (amsPresence/max × 0.3)` normalized to 0-100
- 10 service areas: S/4HANA, RISE/Cloud, AMS, BTP, SuccessFactors, CX, Analytics, Supply Chain, Sustainability, Microsoft Fabric
- AMS service weights: AMS=1.0, S/4HANA=0.8, RISE=0.6, Supply Chain=0.5, Analytics=0.4, MS Fabric=0.35, BTP=0.3, CX/SuccessFactors=0.2, Sustainability=0.15

### Industry Strength Index (ISI)
Per industry: `ISI = (prospectPool/max × 0.35) + (migrationRate × 0.35) + (customerBase/max × 0.3)` normalized to 0-100

### Geography Strength Index (GSI)
Per country: `GSI = (prospects/max × 0.3) + (migRate × 0.25) + (nttCustomerRate × 0.2) + (amsCount/max × 0.25)` normalized to 0-100

### Competitive Advantage Score
Per service area vs Accenture, Deloitte, TCS, Infosys, Wipro, IBM: `AdvScore = (CSI × 0.4) + (competitorGap × 0.3) + (weakCompetitors × 0.3)`
- Positions: Lead / Compete / Niche / Develop

### AI Readiness Score
- Country level: `AIR = (enterpriseAIAdoption × 0.3) + (prospects/max × 0.3) + (govtInvestment × 0.2) + (amsPresence × 0.2)`
- Industry level: `AIR = (migrationTargets/max × 0.4) + (techAffinity × 0.3) + (prospectSize/max × 0.3)`
- Covers: SAP Joule, SAP BTP AI, Microsoft Fabric, Azure OpenAI, GenAI Consulting, Intelligent Automation

### Strategic Focus Score
`Focus = (advantageScore × 0.4) + (capabilityStrength × 0.3) + (industryDemand × 0.3)`
- Recommendations: Defend & Scale / Invest to Win / Targeted Growth / Build Capability

## SAP Market Analysis — Strategic ("Outside-In") View

### SAP Customer Demand Radar (`/api/market-analysis/strategic`)
8 demand areas scored by intensity from real prospect data:
1. S/4HANA Migration (Critical) — ECC end-of-support Dec 2027
2. RISE with SAP / Cloud ERP (High) — rebranded as SAP Cloud ERP Private Edition
3. Clean Core & BTP Extensions (High) — minimize custom code
4. AI-First / SAP Joule & GenAI (High) — shifting to autonomous agents 2026
5. Unified Data & Analytics (Medium) — SAP + Microsoft Fabric zero-copy
6. Industry Cloud Solutions (Medium) — vertical SaaS
7. Sustainability & ESG Reporting (Medium) — CSRD compliance
8. Application Management (Ongoing) — post-migration optimization

Demand intensity formula: `(matchingProspects/total × 0.3) + (migrationRate × 0.3) + (marketGrowth/40 × 0.2) + (urgencyScore × 0.2)`

### Country SAP Services Market Sizing
- Singapore: $493M (2025), 9.5% CAGR
- Malaysia: $350M (2025), 10.0% CAGR
- Indonesia: $575M (2025), 11.0% CAGR
- Australia/NZ: $1,200M (2025), 8.2% CAGR
- Total: $2,618M (2025) → $3,127M (2027)
- Sources: Cognitive Market Research, Market Data Forecast, Business Research Insights (2024-2025)

### NTT Influenceable Revenue
Capture rate per country: `(prospectPenetration × 0.3) + (customerPenetration × 0.3) + (amsPenetration × 0.2) + (competitiveScore × 0.2)`
- Total influenceable: $447.9M (2025) → $537M (2027)
- Average capture rate: 18.5%

### Capability-to-Demand Mapping
Maps each SAP demand area to NTT capability score → Opportunity Gap = demand - capability
- Action thresholds: Gap > 30 = "Invest Heavily", > 15 = "Accelerate", > 0 = "Maintain & Grow", ≤ 0 = "Leverage Leadership"

### Focus Areas Ranking
`FocusScore = (demandIntensity × 0.4) + (opportunityGap × 0.3) + (marketRelevance × 0.3)`

## Market Analysis Page Sections
1. Summary KPIs (total market, influenceable revenue, 2027 projection, prospect count)
2. SAP Customer Demand Radar (8 areas, expandable with formulas)
3. Country Market Sizing (USD cards with 3-year projections + capture rate formulas)
4. NTT Capability-to-Demand Mapping (matrix table with gap scoring)
5. Key Focus Areas (ranked priority list with composite scores)
6. Revenue Summary (charts: by country and by service area, 3-year totals)
7. Opportunity Type Distribution (existing pie chart)
8. Country Prospect Breakdown (existing bar chart)
9. AMS Cross-Reference Insights
10. SAP Ecosystem Trends

## GTM Plan (`/api/gtm-plan`)

### Competitor Exclusion
IT consulting competitors are excluded from the prospect base: Deloitte, DXC, Capgemini, Accenture, Infosys, TCS, Cognizant, HCL Technologies, Tech Mahindra, Fujitsu, SAP SE. Exception: "Wipro Unza" (FMCG subsidiary) is kept.

### Account Tiering & Scoring
Scoring (100-point scale, 37 distinct values):
- Migration Target: +30 | Managed Services Potential: +18
- SAP Install Base: +15 | NTT Existing Customer: +12
- Revenue (continuous, 0-15): `min(15, round(log10(revenue) / log10(400B) × 15))` — logarithmic scale
- Industry attractiveness (0-7): Mining/Energy=7, BFSI/Manufacturing=6, CPG=5, Retail/Auto/Pharma=4, Tech/Telco=3, Other=2
- Country market weight (0-3): Indonesia=3, Australia/NZ=2, Malaysia=2, Singapore=1

Tier thresholds:
- Tier 1 "Strategic" (score ≥ 67): High-touch direct sales, $500K-$2M deals, 9-month cycle, 35% win rate (~30% of prospects)
- Tier 2 "Growth" (score 47-66): Blended direct + partner, $200K-$500K deals, 6-month cycle, 25% win rate (~62% of prospects)
- Tier 3 "Nurture" (score < 47): Digital & event-led, $50K-$200K deals, 4-month cycle, 15% win rate (~8% of prospects)
- Pipeline formula: `accounts × avgDealSize = pipeline`
- Top accounts sorted by score then revenue (higher revenue first as tiebreaker)

### AMS Upsell Opportunity
- AMS customers in focus countries (SG, MY, ID, AU/NZ) not already in prospect list
- Excludes competitors, deduped against prospect names
- 45% win rate (warm relationship), $250K avg upsell deal
- Pipeline and revenue added to overall GTM totals
- Upsell opportunities: S/4HANA Migration, RISE/Cloud, Analytics & BTP, AMS Expansion

### Country GTM Plays
Per country: play name (ECC Migration Blitz / Customer Expansion / AMS-to-Transform / Market Penetration), lead offering, quarterly pipeline targets (15%/25%/30%/30% split)

### Sales Effort Model
- AE ratio: 1 per 8 Tier 1, 1 per 15 Tier 2
- SA ratio: 1 per 10 Tier 1, 1 per 25 Tier 2+3
- BDR ratio: 1 per 30 Tier 3, 1 per 20 Tier 2
- Investment formula: `(AE × $180K) + (SA × $160K) + (BDR × $90K)`

### Customer Outreach Playbook
- Expand Track (existing customers): 6 steps over 12 weeks — Account Review → Executive Alignment → Discovery Workshop → Solution Blueprint → Proposal → Close
- Acquire Track (net new): 6 steps over 20 weeks — Research → Multi-Touch Outreach → Discovery → Technical Deep-Dive → Business Case → Stakeholder Close

### 3-Year Pipeline Roadmap (FY26–FY28)
NTT DATA fiscal year starts April. 12 quarters from Q1 FY26 (Apr '26) to Q4 FY28 (Mar '29).
- FY26 (Launch): Baseline pipeline, ~34% win rate, team hiring, foundation quarter
- FY27 (Scale): 1.6x pipeline multiplier, 38% win rate, +15% investment, +25% headcount, partner channel ramping
- FY28 (Dominate): 2.2x pipeline multiplier, 42% win rate, +25% investment, +40% headcount, ECC deadline peak
- Market CAGR: $447.9M (FY26) → $487M (FY27) → $530M (FY28)
- Quarterly split: 15%/25%/30%/30% within each fiscal year

### Investment vs Return
- Y1 ROI = `(revenueY1 / investmentY1 - 1) × 100`
- 3Y ROI = `(totalRevenue3Y / totalInvestment3Y - 1) × 100`

## GTM Plan Page Sections
1. GTM Overview (influenceable market, 3-year pipeline/revenue, target accounts with prospect/AMS split)
2. Account Tiering (3-tier cards with top accounts showing revenue, expandable)
3. AMS Upsell Opportunity (warm leads — AMS accounts, cloud migration gap, upsell pipeline, top targets by contract value)
4. Country GTM Plays (4 country cards with play name, quarterly targets, priority targets)
5. Sales Effort Model (headcount table with rationale)
6. Customer Outreach Playbook (step-by-step timeline, Expand vs Acquire tracks)
7. 3-Year Pipeline Roadmap (annual summary cards FY26/27/28, 12-quarter bar + area charts, quarterly detail cards per FY)
8. Investment vs Return (Y1 + 3-year cumulative ROI with 14 metrics)

## Executive Summary Page (`/api/executive-summary`)
Unified endpoint pulling from all three data pillars with identical scoring/filtering logic to detail pages.

### Data Consistency
- Uses the same competitor exclusion, 6-factor scoring, tier thresholds, deal sizes, and win rates as GTM Plan
- Pipeline/revenue/ROI numbers verified to match GTM Plan endpoint exactly: $169.1M Y1 pipeline, $57M Y1 revenue, $811.7M 3Y pipeline, $316M 3Y revenue, 781% Y1 ROI, 1336% 3Y ROI
- CSI scores from Capabilities analysis, demand intensity from Market Analysis strategic endpoint

### Page Sections
1. Company Snapshot strip (revenue, employees, consultants, partner status, global reach)
2. The Opportunity (3 large KPIs: $447.9M influenceable market, $811.7M 3Y pipeline, $316M 3Y revenue)
3. Country Landscape (4 cards: prospects, AMS, strategic accounts, pipeline, market size, play name)
4. Capability vs Market Demand (5 strategic areas with demand intensity vs NTT CSI bars, alignment status)
5. 3-Year Revenue Trajectory (bar chart FY26/27/28 + summary cards)
6. GTM Investment Case (4 metrics: investment, pipeline, revenue, ROI)
7. Account Targeting (tier distribution donut + prospect/AMS split)
8. Key Differentiators (5 awards)
9. Top Service Capabilities (5 CSI scores)
10. Navigation CTAs (links to Capabilities, Market Analysis, GTM Plan)

## Capabilities Page Sections
1. Company Snapshot (condensed overview)
2. Capability Strength Index (horizontal bars with formula tooltips)
3. Industry Strength Heatmap (expandable rows with formulas)
4. Geographic Capability Map (country score cards)
5. Competitive Positioning Matrix (expandable with competitor details)
6. AI & Data Platform Spotlight (6 platforms, country readiness, industry AI demand, differentiators)
7. 2-3 Year Strategic Focus Areas (ranked recommendations)

## Theme
NTT DATA blue primary color (HSL 211 100% 45%), professional executive styling
