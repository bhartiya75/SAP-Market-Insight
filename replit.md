# NTT DATA SAP Market Analysis Dashboard

## Overview
Comprehensive SAP market analysis dashboard for NTT DATA Business Solutions, focused on Large Enterprise (LE) clients across Singapore, Malaysia, Indonesia, and ANZ (Australia/NZ). Filtered to show only SAP install base prospects.

## Architecture
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn/UI, Recharts, Wouter routing
- **Backend**: Express.js + TypeScript
- **Data**: Excel files parsed via `xlsx` package + PPTX file parsed via ZIP/XML extraction from `attached_assets/` directory

## Pipeline (8 Stages)
1. Executive Summary (`/`) - Dashboard with KPIs, charts, AMS overview, country breakdown
2. NTT DATA Capabilities (`/capabilities`) - Strategic capability analysis with CSI, competitive positioning, AI spotlight
3. Existing Customers (`/customers`) - NTT DATA customer base from Mining Meister export
4. AMS Install Base (`/ams-customers`) - NTT AMS customer GTM motion data (397 customers, 271 SAP matched)
5. SAP Prospects (`/prospects`) - SAP install base LE prospects across 4 focus countries
6. SAP Market Analysis (`/market-analysis`) - TAM, SAP ecosystem trends, AMS cross-reference insights
7. Opportunities (`/opportunities`) - Scored/ranked prospects with export capability
8. ABM Targeting (`/abm-targeting`) - Export for Apollo.io and Clay.com workflows

## Data Files
- `SG_Account_Planning_LE_Prospects_-_TAM_2_*.xlsx` (Sheet: "SG Prospects - LE")
- `SAP_LE_SME_Target_Customer_Analysis_-_Malaysia_2_*.xlsx` (Sheet: "LE")
- `ID_Account_Planning_LE_Prospects_-_TAM_v2_2_*.xlsx` (Sheet: "Main")
- `AU_Account_Planning_LE_Prospects_-_TAM.v2_2_*.xlsx` (Sheet: "LE List")
- `Mining_Meister_20260309_NTT_Customers_*.xlsx` (Sheet: "SAPUI5 Export")
- `NTT_AMS_Customer_GTM_Motion_*.pptx` (Slides 7-33: AMS customer data)

## Key Files
- `server/data/parseExcel.ts` - Excel/PPTX parsing, AMS extraction, analytics generation
- `server/routes.ts` - API endpoints (dashboard/summary, prospects, customers, ams-customers, capabilities, capabilities/analysis, market-analysis, opportunities)
- `client/src/App.tsx` - Root with sidebar + routing (8 routes)
- `client/src/components/app-sidebar.tsx` - 8-stage pipeline navigation
- `client/src/pages/*.tsx` - All 8 page components

## Data Processing
- **SAP-Only Filter**: All prospects filtered to `sapInstallBase === "Yes"` before any analysis
- **AMS PPTX Parsing**: ZIP/XML extraction from PowerPoint slides, no external PPTX library needed
- **AMS Data**: 397 total AMS customers (271 matched with SAP IB, 126 NTT-unique), contract values in EUR (European format)
- **Country Normalization**: "BU Malaysia" → "Malaysia" in AMS data

## Scoring Methodologies

### Opportunity Score (Prospects)
Migration Target (+40) | Managed Services (+25) | SAP Install Base (+20, all qualify) | Existing NTT Customer (+15) | Revenue >$10B (+10) | Revenue >$1B (+5)

### Capability Strength Index (CSI) — `/api/capabilities/analysis`
Per service area: `CSI = (marketDemand/max × 0.4) + (existingBase/max × 0.3) + (amsPresence/max × 0.3)` normalized to 0-100
- 10 service areas: S/4HANA, RISE/Cloud, AMS, BTP, SuccessFactors, CX, Analytics, Supply Chain, Sustainability, Microsoft Fabric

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
