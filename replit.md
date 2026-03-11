# NTT DATA SAP Market Analysis Dashboard

## Overview
This project delivers a comprehensive SAP market analysis dashboard for NTT DATA Business Solutions, focusing on Large Enterprise (LE) clients across Singapore, Malaysia, Indonesia, and ANZ. The dashboard filters for SAP install base prospects and provides strategic "outside-in" SAP market analysis, including demand mapping, country market sizing in USD, and NTT influenceable revenue with auditable formulas. Its core purpose is to offer a unified, strategic overview of market opportunities and NTT DATA's capabilities across nine key stages, from executive summary to ABM targeting. The project aims to enable data-driven decision-making for sales, marketing, and strategy teams, identifying growth areas, optimizing resource allocation, and ultimately increasing market penetration and revenue for NTT DATA's SAP services.

## User Preferences
I prefer clear, concise language and direct answers. For development, I favor an iterative approach with regular updates. Please ask for confirmation before making any significant architectural or design changes. I value detailed explanations when new features or complex logic are introduced. Do not make changes to the `attached_assets/` folder.

## System Architecture
The application is built with a modern web stack:
- **Frontend**: Developed using React with TypeScript, leveraging Vite for tooling, Tailwind CSS for styling, Shadcn/UI for UI components, Recharts for data visualization, and Wouter for client-side routing.
- **Backend**: An Express.js server written in TypeScript handles API requests and data processing.
- **Data Handling**: Excel files are parsed using the `xlsx` package, and PPTX files (specifically for AMS customer data) are processed via ZIP/XML extraction to avoid external PPTX libraries. All data is filtered to include only SAP install base prospects.
- **UI/UX**: The design adopts a professional, executive style with NTT DATA blue as the primary color (HSL 211 100% 45%). It features a Fiori-style card grid for displaying customer and AMS data, responsive layouts, and consistent navigation across nine distinct pipeline stages accessible via a sidebar.
- **Key Features**:
    - **Scoring Methodologies**: Implement various scoring algorithms including Opportunity Score, Capability Strength Index (CSI), Industry Strength Index (ISI), Geography Strength Index (GSI), Competitive Advantage Score, AI Readiness Score, and Strategic Focus Score to provide nuanced insights.
    - **Strategic Market Analysis**: Includes an SAP Customer Demand Radar, Country SAP Services Market Sizing with NTT Influenceable Revenue calculations, and Capability-to-Demand Mapping.
    - **Go-To-Market (GTM) Plan**: Features account tiering with a hybrid scoring model — Singapore uses NTT Urgency source tiers from the Excel file (Tier 1/2/3 → Strategic/Growth/Nurture), other countries use a 7-factor computed score formula. Full audit trail with per-account score breakdowns. AMS upsell opportunity identification, country-specific GTM plays, a sales effort model, and a customer outreach playbook.
    - **AI-Powered Insights**: Integrates OpenAI's `gpt-4o-mini` to generate SAP engagement insights for customers and AMS accounts, with in-memory caching to optimize API calls.
    - **Data Consistency**: Ensures all executive summaries and detailed reports use identical scoring, filtering, and calculation logic for pipeline, revenue, and ROI metrics.

## External Dependencies
- **Data Files**:
    - `SG_Account_Planning_LE_Prospects_SAP_19012026_*.xlsx` (Sheet: "SAP RISE and Cloud Services", 83 SAP IB prospects)
    - `SAP_LE_SME_Target_Customer_Analysis_-_Malaysia_2_*.xlsx`
    - `ID_Account_Planning_LE_Prospects_-_TAM_v2_2_*.xlsx`
    - `AU_Account_Planning_LE_Prospects_-_TAM.v2_2_*.xlsx`
    - `Mining_Meister_20260309_NTT_Customers_*.xlsx`
    - `NTT_AMS_Customer_GTM_Motion_*.pptx`
- **OpenAI**: Utilizes `gpt-4o-mini` for generating AI-powered SAP engagement insights.
- **Apollo.io / Clay.com**: The ABM Targeting stage is designed to export data for integration with these platforms for marketing workflows.

## Customers Page Features
- **XL+ Strategic Accounts**: Fiori-style card grid (~96 accounts), NTT/SAP entities excluded, sorted by revenue
- **Lower LE Opportunities — Australia**: Separate section showing L-sized Australian customers from Mining Meister with proven NTT relationships
- **AI SAP Insights**: Per-card OpenAI-powered analysis via POST `/api/customers/insights` (shared with AMS page)

## Key Numbers (with SG source tiers + penetration rate model)
- Total SAP IB Prospects: 297 (SG: 83, MY: 20, ID: 133, AU/NZ: 61) → 294 after competitor exclusion
- Tiers: Strategic=105, Growth=145, Nurture=44
  - SG: T1=39, T2=18, T3=25 (source file tiers, 1 competitor excluded)
  - ID: T1=38, T2=95, T3=0 (computed)
  - MY: T1=12, T2=8, T3=0 (computed)
  - AU/NZ: T1=16, T2=24, T3=19 (computed)
- Deal sizes: T1=$5M-$15M (avg $10M), T2=$200K-$500K, T3=$50K-$200K, AMS=$250K upsell
- **Penetration Rate Model**: T1 accounts use Y1=15% penetration (16 active of 105), FY27=25%, FY28=35%. This ensures Y1 pipeline stays below the $447.9M influenceable market.
- Y1 Pipeline: $248.6M | Y1 Revenue: $84.0M (blended WR 33.8%)
- 3Y Pipeline: $1,095.7M | 3Y Revenue: $425.3M
- Total accounts: 423 (294 prospects + 129 AMS)
- NTT DATA FY starts April: FY26=Apr'26–Mar'27

## Market Funnel (Executive Summary)
- **SAP TAM**: $2,618M = SG $493M + MY $350M + ID $575M + AU/NZ $1,200M (IDC/Gartner APAC SAP market reports)
- **Influenceable Market**: $447.9M = TAM × LE share (~35%) × SAP IB penetration (~65%) × competitive positioning (~75%)
- **Y1 Pipeline**: $248.6M (55% of influenceable, penetration-adjusted)
- **Y1 Revenue**: $84.0M (win-rate-adjusted: T1=35%, T2=25%, T3=15%, AMS=45%)
- Growth trajectory: FY26 $447.9M → FY27 $487M (+8.7%) → FY28 $530M (+8.8%)
- "How We Calculate" expandable methodology panel on Executive Summary page

## Capability Strength Index (CSI)
- **Formula**: CSI = Market Demand (30%) + Customer Base (25%) + AMS Presence (20%) + **Skill Profile (25%)**
- **Skill Profile** scores NTT DATA's resource readiness per service: global SAP consultant pool (14,400+), offshore delivery centers (India, Philippines, Vietnam), service-specific certifications
- Skill Profile scores: S/4HANA=85, AMS=90, RISE/Cloud=75, DSC=65, D&A=60, SF/HCM=55, MS Fabric=55, BTP=50, CX=45, Sustainability=35
- **Win Probability**: High (CSI ≥ 50, 60-80%), Medium (CSI ≥ 30, 35-55%), Low (CSI < 30, 15-35%)
- **3 Actions to Win**: Service-specific recommended actions per capability tile
- Both `/api/executive-summary` (top 5) and `/api/capabilities/analysis` (all 10) share identical CSI logic with skill profiles

## Drill-Down Navigation (Executive Summary)
- Every major section on the Executive Summary dashboard is wrapped in `DrillDownSection` — clicking navigates to the relevant detail page
- **Mapping**: Capability Summary → `/capabilities`, Market Funnel → `/market-analysis`, Country Landscape → `/market-analysis`, Capability vs Demand → `/capabilities`, 3-Year Revenue → `/gtm-plan`, GTM Investment → `/gtm-plan`, Account Targeting → `/gtm-plan`, Top Capabilities → `/capabilities`
- Hover shows a label+icon badge (top-right) and a ring highlight around the section
- Internal toggles ("How to Win", "How We Calculate") use `data-stop-nav` attribute to prevent click propagation to the navigation handler
- Bottom navigation CTA cards removed (redundant with drill-down)

## Demand-Area Attack Plans (GTM ↔ Market Analysis Alignment)
- **Purpose**: Links the 5 demand areas from Market Analysis (S/4HANA Migration, AI-First/Joule, RISE/Cloud, Clean Core/BTP, Sustainability) to per-country GTM execution plans
- **Backend**: `demandAreaDefsGTM` array in `/api/gtm-plan` defines each area with relevant industries, urgency, market growth %, and tier-specific tactics (T1 strategic, T2 growth)
- **Per-Country Computation**: For each country, filters prospects by industry match against each demand area → counts T1/T2 targets, computes `demandIntensity` via 4-factor blend: coverage (matching/total × 30%) + migration ratio (30%) + market growth (growth%/40 × 20%) + urgency weight (Critical=100, High=75, Medium=50 × 20%). `estimatedPipelineM` computed from tier deal assumptions (T1 active × $10M + T2 × $350K) — indicative per-area potential, not additive slices of country total
- **Data Shape**: `attackPlans[]` per country — `{ demandArea, demandIntensity, marketGrowthPct, urgency, tier1Targets, tier2Targets, tier1Tactic, tier2Tactic, estimatedPipelineM, topIndustries[] }`
- **Frontend**: Rendered below country summary stats in GTM Plan page; AI-related rows highlighted in purple with Sparkles icon; shows demand intensity bar, T1/T2 tactic cards, estimated pipeline per area
- **AI/Joule Highlight**: AI-First demand area rows use purple border/bg and Sparkles icon to draw attention as #2 demand area (36.9% CAGR)

## Win/Loss Analysis (GTM Plan)
- **Data Source**: `2025_Losess_APAC_April_to_Feb_*.xlsx` — 3 sheets (Apr-Nov basic, Dec/Jan-Feb rich with loss categories, predictability, competitor info, post-loss opportunities)
- **Parsing**: `parseWinLossData()` in `parseExcel.ts` normalizes across sheets — country mapping (AU→Australia/NZ, SG→Singapore, etc.), LOB normalization (typo-tolerant), loss category inference from free-text for Sheet 1, explicit categories for Sheets 2-3
- **Filtering**: Only 4 target countries (SG, MY, ID, AU/NZ) — excludes Thailand and India. TCV values >50K are divided by 1000 to handle mixed unit inconsistencies
- **Backend**: `winLossAnalysis` object added to `/api/gtm-plan` response containing: lossCategories (ranked by count), countryLosses, lobLosses, predictability stats, postLossTargets (accounts for AMS/BTP re-engagement), monthlyTrend, gtmImplications (auto-generated based on patterns)
- **Frontend**: Section positioned after Country GTM Plays, before Sales Effort Model. Shows: 4 summary KPI cards, loss category breakdown bars, country loss heatmap, service line losses, post-loss recovery targets table, GTM implications callout box
- **Key Insight**: Pricing is #1 loss driver (~29%) → offshore cost advantage messaging; 69% of losses were predictable → deal qualification framework needed

## PowerPoint Export
- **Endpoint**: `GET /api/export-ppt` — generates a full .pptx presentation with all dashboard data
- **Library**: `pptxgenjs` for server-side PPT generation
- **Generator**: `server/generatePpt.ts` — takes data from all 4 API endpoints and builds ~20 slides
- **Slides**: Title, Company Snapshot, Market Opportunity Funnel, CSI Scores, Country Landscape, 3-Year Revenue & Investment, Industry Strength, Competitive Positioning, AI Platform, Strategic Focus, Demand Radar, Country Market Sizing, Account Tiering, AMS Upsell, Country GTM Plays (1 per country), Win/Loss Analysis, Sales Effort, 3-Year Roadmap, ROI Summary
- **Download Button**: Sidebar footer — "Download Presentation" button triggers file download
- **Brand Colors**: NTT Blue (#003087), Green accent (#00A651)

## Scoring & Tiering
- **SG**: Uses `NTT Urgency` column from source file (Tier 1→Strategic, Tier 2→Growth, Tier 3→Nurture)
- **ID/MY/AU**: Computed score: MigTarget(+30) + MgdSvc(+18) + SAP IB(+15) + NTTCust(+12) + Rev(0-15 log) + Industry(0-7) + Country(0-3)
- Thresholds: Strategic≥67, Growth 47-66, Nurture<47
- `sourceTier` field on ProspectRecord (optional, only SG has it)
- Audit trail: GTM plan response includes `auditSummary` with full formula, per-country breakdown, pipeline formulas, penetration model
- Frontend: Expandable score breakdown per account, "Source: Tier X" badge for SG accounts
