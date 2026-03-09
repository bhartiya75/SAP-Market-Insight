# NTT DATA SAP Market Analysis Dashboard

## Overview
Comprehensive SAP market analysis dashboard for NTT DATA Business Solutions, focused on Large Enterprise (LE) clients across Singapore, Malaysia, Indonesia, and ANZ (Australia/NZ).

## Architecture
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn/UI, Recharts, Wouter routing
- **Backend**: Express.js + TypeScript
- **Data**: Excel files parsed via `xlsx` package from `attached_assets/` directory

## Pipeline (7 Stages)
1. Executive Summary (`/`) - Dashboard with KPIs, charts, country breakdown
2. NTT DATA Capabilities (`/capabilities`) - Company overview, services, APAC presence
3. Existing Customers (`/customers`) - NTT DATA customer base from Mining Meister export
4. Potential Customers (`/prospects`) - LE prospects across 4 focus countries with filters
5. SAP Market Analysis (`/market-analysis`) - TAM, SAP ecosystem trends, install base analysis
6. Opportunities (`/opportunities`) - Scored/ranked prospects with export capability
7. ABM Targeting (`/abm-targeting`) - Export for Apollo.io and Clay.com workflows

## Data Files
- `SG_Account_Planning_LE_Prospects_-_TAM_2_*.xlsx` (Sheet: "SG Prospects - LE")
- `SAP_LE_SME_Target_Customer_Analysis_-_Malaysia_2_*.xlsx` (Sheet: "LE")
- `ID_Account_Planning_LE_Prospects_-_TAM_v2_2_*.xlsx` (Sheet: "Main")
- `AU_Account_Planning_LE_Prospects_-_TAM.v2_2_*.xlsx` (Sheet: "LE List")
- `Mining_Meister_20260309_NTT_Customers_*.xlsx` (Sheet: "SAPUI5 Export")

## Key Files
- `server/data/parseExcel.ts` - Excel parsing, analytics generation
- `server/routes.ts` - API endpoints (dashboard/summary, prospects, customers, capabilities, market-analysis, opportunities)
- `client/src/App.tsx` - Root with sidebar + routing
- `client/src/components/app-sidebar.tsx` - 7-stage pipeline navigation
- `client/src/pages/*.tsx` - All 7 page components

## Scoring Methodology
Migration Target (+40) | Managed Services (+25) | SAP Install Base (+20) | Existing NTT Customer (+15) | Revenue >$10B (+10) | Revenue >$1B (+5)

## Theme
NTT DATA blue primary color (HSL 211 100% 45%), professional executive styling

## Key Stats
- 841 total LE prospects across 4 countries
- 353 existing NTT DATA customers
- 193 migration targets, 159 managed services potential
