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

## Key Numbers (with SG source tiers applied)
- Total SAP IB Prospects: 297 (SG: 83, MY: 20, ID: 133, AU/NZ: 61) → 294 after competitor exclusion
- Tiers: Strategic=105, Growth=145, Nurture=44
  - SG: T1=39, T2=18, T3=25 (source file tiers, 1 competitor excluded)
  - ID: T1=38, T2=95, T3=0 (computed)
  - MY: T1=12, T2=8, T3=0 (computed)
  - AU/NZ: T1=16, T2=24, T3=19 (computed)
- Deal sizes: T1=$5M-$15M (avg $10M), T2=$200K-$500K, T3=$50K-$200K, AMS=$250K upsell
- Y1 Pipeline: $1,138.6M | Y1 Revenue: $395.5M
- 3Y Pipeline: $5,465.3M | 3Y Revenue: $2,139.5M
- Total accounts: 423 (294 prospects + 129 AMS)
- NTT DATA FY starts April: FY26=Apr'26–Mar'27

## Scoring & Tiering
- **SG**: Uses `NTT Urgency` column from source file (Tier 1→Strategic, Tier 2→Growth, Tier 3→Nurture)
- **ID/MY/AU**: Computed score: MigTarget(+30) + MgdSvc(+18) + SAP IB(+15) + NTTCust(+12) + Rev(0-15 log) + Industry(0-7) + Country(0-3)
- Thresholds: Strategic≥67, Growth 47-66, Nurture<47
- `sourceTier` field on ProspectRecord (optional, only SG has it)
- Audit trail: GTM plan response includes `auditSummary` with full formula, per-country breakdown, pipeline formulas
- Frontend: Expandable score breakdown per account, "Source: Tier X" badge for SG accounts