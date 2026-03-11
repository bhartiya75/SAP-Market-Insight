import PptxGenJSModule from "pptxgenjs";
const PptxGenJS = (PptxGenJSModule as any).default || PptxGenJSModule;

const COLORS = {
  nttBlue: "003087",
  nttGreen: "00A651",
  darkBlue: "001F5B",
  lightBlue: "E8F0FE",
  mediumBlue: "4285F4",
  white: "FFFFFF",
  black: "1A1A1A",
  gray: "6B7280",
  lightGray: "F3F4F6",
  border: "E5E7EB",
  emerald: "10B981",
  amber: "F59E0B",
  red: "EF4444",
  purple: "8B5CF6",
};

const FONT = "Arial";

function addSlideHeader(slide: any, title: string, subtitle?: string) {
  slide.addText(title, {
    x: 0.5, y: 0.2, w: 8.5, h: 0.45,
    fontSize: 20, fontFace: FONT, color: COLORS.nttBlue, bold: true,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.5, y: 0.6, w: 8.5, h: 0.3,
      fontSize: 10, fontFace: FONT, color: COLORS.gray,
    });
  }
}

function addFooter(slide: any, pptx: any, pageNum: number) {
  slide.addText("NTT DATA Business Solutions — Confidential", {
    x: 0.5, y: 5.2, w: 5, h: 0.2,
    fontSize: 7, fontFace: FONT, color: COLORS.gray,
  });
  slide.addText(`${pageNum}`, {
    x: 8.8, y: 5.2, w: 0.5, h: 0.2,
    fontSize: 7, fontFace: FONT, color: COLORS.gray, align: "right",
  });
}

function addKpiBox(slide: any, x: number, y: number, w: number, h: number, label: string, value: string, color: string, sublabel?: string) {
  slide.addShape("rect" as any, { x, y, w, h, fill: { color: COLORS.lightGray }, rectRadius: 0.05 });
  slide.addText(label, { x, y: y + 0.05, w, h: 0.2, fontSize: 7, fontFace: FONT, color: COLORS.gray, align: "center" });
  slide.addText(value, { x, y: y + 0.22, w, h: 0.3, fontSize: 16, fontFace: FONT, color, bold: true, align: "center" });
  if (sublabel) {
    slide.addText(sublabel, { x, y: y + 0.5, w, h: 0.15, fontSize: 6, fontFace: FONT, color: COLORS.gray, align: "center" });
  }
}

function addTableSlide(slide: any, headers: string[], rows: string[][], x: number, y: number, w: number, colWidths?: number[]) {
  const tableData = [
    headers.map(h => ({ text: h, options: { fontSize: 8, bold: true, color: COLORS.white, fill: { color: COLORS.nttBlue }, fontFace: FONT, align: "center" as const } })),
    ...rows.map((row, i) =>
      row.map(cell => ({ text: cell, options: { fontSize: 7, color: COLORS.black, fill: { color: i % 2 === 0 ? COLORS.white : COLORS.lightGray }, fontFace: FONT } }))
    ),
  ];
  const cw = colWidths || headers.map(() => w / headers.length);
  slide.addTable(tableData, { x, y, colW: cw, border: { pt: 0.5, color: COLORS.border } });
}

export async function generatePptx(execData: any, capData: any, capAnalysis: any, marketData: any, gtmData: any): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "NTT DATA Business Solutions";
  pptx.title = "SAP Market Analysis — APAC Large Enterprise";
  let pageNum = 0;

  // ===== SLIDE 1: TITLE =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    slide.background = { fill: COLORS.nttBlue };
    slide.addText("SAP Market Analysis", {
      x: 1, y: 1.2, w: 8, h: 0.8,
      fontSize: 36, fontFace: FONT, color: COLORS.white, bold: true,
    });
    slide.addText("APAC Large Enterprise — Singapore, Malaysia, Indonesia, ANZ", {
      x: 1, y: 2.0, w: 8, h: 0.5,
      fontSize: 16, fontFace: FONT, color: "A8C8FF",
    });
    slide.addText("NTT DATA Business Solutions", {
      x: 1, y: 2.7, w: 8, h: 0.4,
      fontSize: 14, fontFace: FONT, color: COLORS.white, bold: true,
    });
    slide.addText(`FY26–FY28 Strategic Plan  |  ${execData.marketOpportunity?.filteredProspects || 294} SAP LE Prospects  |  $${execData.marketOpportunity?.influenceableMarketM || 447.9}M Influenceable Revenue`, {
      x: 1, y: 3.3, w: 8, h: 0.3,
      fontSize: 10, fontFace: FONT, color: "A8C8FF",
    });
    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 2: EXECUTIVE SUMMARY — COMPANY SNAPSHOT =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const cs = execData.companySnapshot;
    addSlideHeader(slide, "Executive Summary", "NTT DATA Business Solutions — Company Overview");

    const stats = [
      { label: "Revenue", value: cs.revenue },
      { label: "Employees", value: cs.employees },
      { label: "SAP Consultants", value: cs.consultants },
      { label: "SAP Status", value: cs.sapPartnerStatus },
      { label: "Countries", value: cs.countries },
      { label: "Customers", value: cs.globalCustomers },
      { label: "Data Centers", value: String(cs.datacenters) },
      { label: "NTT Group Revenue", value: cs.nttGroupRevenue },
    ];

    stats.forEach((s, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      addKpiBox(slide, 0.5 + col * 2.3, 1.0 + row * 0.85, 2.1, 0.75, s.label, s.value, COLORS.nttBlue);
    });

    slide.addText("Industry Recognition & Awards", {
      x: 0.5, y: 2.8, w: 9, h: 0.25,
      fontSize: 11, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const awards = cs.awards || [];
    awards.forEach((award: string, i: number) => {
      slide.addText(`✦  ${award}`, {
        x: 0.7, y: 3.1 + i * 0.25, w: 8.5, h: 0.22,
        fontSize: 9, fontFace: FONT, color: COLORS.black,
      });
    });

    slide.addText("APAC Focus: 4 Countries — Singapore, Malaysia, Indonesia, Australia/NZ", {
      x: 0.5, y: 4.5, w: 9, h: 0.25,
      fontSize: 9, fontFace: FONT, color: COLORS.gray, italic: true,
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 3: MARKET OPPORTUNITY FUNNEL =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const mo = execData.marketOpportunity;
    const gtm = execData.gtmSummary;
    const tam = execData.tamMethodology;
    addSlideHeader(slide, "Market Opportunity", "TAM → Influenceable Market → Pipeline → Revenue");

    addKpiBox(slide, 0.5, 1.0, 2.1, 0.85, "SAP TAM (4 Countries)", `$${(tam.tam.valueM / 1000).toFixed(1)}B`, COLORS.nttBlue, tam.tam.source);
    addKpiBox(slide, 2.8, 1.0, 2.1, 0.85, "Influenceable Market", `$${mo.influenceableMarketM}M`, COLORS.mediumBlue, `${Math.round((mo.influenceableMarketM / tam.tam.valueM) * 100)}% of TAM`);
    addKpiBox(slide, 5.1, 1.0, 2.1, 0.85, "Y1 Pipeline", `$${gtm.pipelineY1M}M`, COLORS.emerald, `${gtm.blendedWinRatePct}% Win Rate`);
    addKpiBox(slide, 7.4, 1.0, 2.1, 0.85, "Y1 Revenue", `$${gtm.revenueY1M}M`, COLORS.nttGreen, `${Math.round((gtm.revenueY1M / mo.influenceableMarketM) * 100)}% capture`);

    slide.addText("Influenceable Market Formula", {
      x: 0.5, y: 2.1, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });
    slide.addText(tam.influenceable.formula, {
      x: 0.5, y: 2.35, w: 9, h: 0.3,
      fontSize: 8, fontFace: FONT, color: COLORS.gray,
    });

    slide.addText("Country TAM Breakdown", {
      x: 0.5, y: 2.8, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const countryHeaders = ["Country", "Market Size", "Characteristic"];
    const countryRows = tam.tam.countryBreakdown.map((c: any) => [c.country, `$${c.marketM}M`, c.note]);
    addTableSlide(slide, countryHeaders, countryRows, 0.5, 3.1, 9, [2, 1.5, 5.5]);

    slide.addText("3-Year Growth Trajectory", {
      x: 0.5, y: 4.2, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const roadmap = gtm.annualRoadmap || [];
    roadmap.forEach((yr: any, i: number) => {
      addKpiBox(slide, 0.5 + i * 3.1, 4.5, 2.8, 0.6, yr.year, `$${yr.pipelineM}M → $${yr.revenueM}M`, COLORS.mediumBlue, `WR: ${yr.winRatePct}% | T1 Pen: ${yr.t1PenetrationPct}%`);
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 4: CAPABILITY STRENGTH INDEX =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Capability Strength Index (CSI)", "CSI = Market Demand (30%) + Customer Base (25%) + AMS Presence (20%) + Skill Profile (25%)");

    const services = capAnalysis.serviceAreaIndex || [];
    const headers = ["Service Area", "CSI Score", "Win Prob", "Demand", "Existing Base", "AMS", "Skill"];
    const rows = services.map((s: any) => [
      s.service,
      `${s.score}/100`,
      `${s.winProbability} (${s.winProbabilityPct}%)`,
      String(s.marketDemand),
      String(s.existingBase),
      String(s.amsPresence),
      `${s.skillProfileScore}/100`,
    ]);
    addTableSlide(slide, headers, rows, 0.3, 1.0, 9.4, [2.5, 1, 1.3, 0.9, 1.1, 0.8, 1]);

    slide.addText("Actions to Win — Top Service Areas", {
      x: 0.5, y: 3.0, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    let actY = 3.3;
    services.slice(0, 3).forEach((s: any) => {
      slide.addText(s.service, { x: 0.5, y: actY, w: 9, h: 0.2, fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      actY += 0.2;
      (s.actions || []).forEach((action: string) => {
        slide.addText(`• ${action}`, { x: 0.7, y: actY, w: 8.5, h: 0.2, fontSize: 7, fontFace: FONT, color: COLORS.black });
        actY += 0.18;
      });
      actY += 0.05;
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 5: COUNTRY LANDSCAPE =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Country Landscape", "Market sizing and prospect distribution across 4 target countries");

    const countries = execData.countrySnapshot || [];
    countries.forEach((c: any, i: number) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.5 + col * 4.7;
      const y = 1.0 + row * 1.9;

      slide.addShape("rect" as any, { x, y, w: 4.3, h: 1.7, fill: { color: COLORS.lightGray }, rectRadius: 0.05 });
      slide.addText(c.country, { x: x + 0.15, y: y + 0.05, w: 2, h: 0.25, fontSize: 12, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      slide.addText(`Market: $${c.marketSizeM}M  |  CAGR: ${c.cagr}%`, { x: x + 0.15, y: y + 0.3, w: 4, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.gray });

      const details = [
        `Prospects: ${c.prospects}  |  Strategic: ${c.strategicAccounts}`,
        `AMS Accounts: ${c.amsAccounts}  |  Migration: ${c.migrationTargets}`,
        `Existing Customers: ${c.existingCustomers}`,
        `Pipeline: $${c.pipelineM}M  |  Play: ${c.playName}`,
      ];
      details.forEach((d, di) => {
        slide.addText(d, { x: x + 0.15, y: y + 0.55 + di * 0.22, w: 4, h: 0.2, fontSize: 7, fontFace: FONT, color: COLORS.black });
      });
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 6: 3-YEAR REVENUE & INVESTMENT =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const gtm = execData.gtmSummary;
    addSlideHeader(slide, "3-Year Revenue Trajectory & GTM Investment", "FY26–FY28 pipeline growth and return on investment");

    const roadmap = gtm.annualRoadmap || [];
    const headers = ["Metric", "FY26", "FY27", "FY28", "3-Year Total"];
    const rows = [
      ["Pipeline", `$${roadmap[0]?.pipelineM}M`, `$${roadmap[1]?.pipelineM}M`, `$${roadmap[2]?.pipelineM}M`, `$${gtm.threeYearPipelineM}M`],
      ["Revenue", `$${roadmap[0]?.revenueM}M`, `$${roadmap[1]?.revenueM}M`, `$${roadmap[2]?.revenueM}M`, `$${gtm.threeYearRevenueM}M`],
      ["Win Rate", `${roadmap[0]?.winRatePct}%`, `${roadmap[1]?.winRatePct}%`, `${roadmap[2]?.winRatePct}%`, "—"],
      ["Market Size", `$${roadmap[0]?.marketM}M`, `$${roadmap[1]?.marketM}M`, `$${roadmap[2]?.marketM}M`, "—"],
      ["T1 Penetration", `${roadmap[0]?.t1PenetrationPct}%`, `${roadmap[1]?.t1PenetrationPct}%`, `${roadmap[2]?.t1PenetrationPct}%`, "—"],
    ];
    addTableSlide(slide, headers, rows, 0.5, 1.0, 9, [2, 1.5, 1.5, 1.5, 2]);

    slide.addText("GTM Investment Case", {
      x: 0.5, y: 3.0, w: 9, h: 0.25,
      fontSize: 11, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    addKpiBox(slide, 0.5, 3.3, 2.1, 0.75, "Y1 Investment", `$${gtm.investmentY1K}K`, COLORS.nttBlue, `${gtm.headcount} headcount`);
    addKpiBox(slide, 2.8, 3.3, 2.1, 0.75, "Y1 Pipeline", `$${gtm.pipelineY1M}M`, COLORS.mediumBlue, `${gtm.totalAccounts} accounts`);
    addKpiBox(slide, 5.1, 3.3, 2.1, 0.75, "Y1 Revenue", `$${gtm.revenueY1M}M`, COLORS.emerald, `${gtm.blendedWinRatePct}% WR`);
    addKpiBox(slide, 7.4, 3.3, 2.1, 0.75, "Y1 ROI", `${gtm.roiY1Pct}%`, COLORS.nttGreen, `3Y: ${gtm.roi3YPct}%`);

    slide.addText("Pipeline vs. Influenceable Market Explainer", {
      x: 0.5, y: 4.3, w: 9, h: 0.25,
      fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });
    slide.addText(
      `The $${execData.marketOpportunity?.influenceableMarketM}M influenceable market is the total addressable opportunity. ` +
      `Y1 pipeline of $${gtm.pipelineY1M}M reflects realistic penetration rates — only ~15% of Tier 1 strategic accounts pursued in Year 1. ` +
      `As penetration grows (15% → 25% → 35%), the 3-year pipeline reaches $${gtm.threeYearPipelineM}M.`,
      { x: 0.5, y: 4.55, w: 9, h: 0.5, fontSize: 7, fontFace: FONT, color: COLORS.gray }
    );

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 7: CAPABILITIES — INDUSTRY STRENGTH =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Industry Strength Heatmap", "Ranked by: Prospect Pool (35%) + Migration Rate (35%) + NTT Customers (30%)");

    const industries = capAnalysis.industryStrengthIndex || [];
    const headers = ["Industry", "Prospects", "Migration %", "NTT Customers", "Score"];
    const rows = industries.slice(0, 12).map((ind: any) => [
      ind.industry,
      String(ind.prospectPool),
      `${ind.migrationRate}%`,
      String(ind.customerBase),
      `${ind.score}/100`,
    ]);
    addTableSlide(slide, headers, rows, 0.5, 1.0, 9, [3, 1.3, 1.5, 1.5, 1.2]);

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 8: COMPETITIVE POSITIONING =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Competitive Positioning Matrix", "NTT DATA vs. major SAP competitors across service areas");

    const matrix = capAnalysis.competitiveMatrix || [];
    const headers = ["Service Area", "Position", "NTT Score", "Advantage", "Strong Competitors", "Weak Competitors"];
    const rows = matrix.slice(0, 10).map((m: any) => [
      m.service,
      m.position,
      `${m.nttScore}/100`,
      `${m.advantageScore}/100`,
      (m.competitorsStrong || []).join(", ") || "—",
      (m.competitorsWeak || []).join(", ") || "—",
    ]);
    addTableSlide(slide, headers, rows, 0.3, 1.0, 9.4, [2.2, 1, 1, 1, 2.1, 2.1]);

    slide.addText("Key Competitors Overview", {
      x: 0.5, y: 3.8, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const competitors = capAnalysis.competitors || [];
    competitors.slice(0, 4).forEach((c: any, i: number) => {
      const x = 0.5 + i * 2.35;
      slide.addShape("rect" as any, { x, y: 4.1, w: 2.15, h: 1, fill: { color: COLORS.lightGray }, rectRadius: 0.05 });
      slide.addText(c.name, { x: x + 0.1, y: 4.15, w: 2, h: 0.2, fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      slide.addText(c.sapTier, { x: x + 0.1, y: 4.35, w: 2, h: 0.15, fontSize: 6, fontFace: FONT, color: COLORS.gray });
      slide.addText(c.marketShare || "", { x: x + 0.1, y: 4.5, w: 2, h: 0.15, fontSize: 6, fontFace: FONT, color: COLORS.black });
      slide.addText(`Strengths: ${(c.strengths || []).slice(0, 2).join(", ")}`, { x: x + 0.1, y: 4.7, w: 2, h: 0.15, fontSize: 6, fontFace: FONT, color: COLORS.gray });
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 9: AI & DATA PLATFORM =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "AI & Data Platform Capability", "SAP Joule, Microsoft Fabric, and AI readiness across APAC");

    const aiPlats = capAnalysis.aiPlatforms || [];
    const headers = ["Platform", "Category", "Maturity", "NTT Capability", "Differentiator"];
    const rows = aiPlats.slice(0, 6).map((p: any) => [
      p.name,
      p.category,
      p.maturity,
      p.nttCapability?.substring(0, 60) || "—",
      p.nttDifferentiator?.substring(0, 60) || "—",
    ]);
    addTableSlide(slide, headers, rows, 0.3, 1.0, 9.4, [1.8, 1.2, 1, 2.7, 2.7]);

    const aiCountry = capAnalysis.aiCountryReadiness || [];
    if (aiCountry.length > 0) {
      slide.addText("Country AI Readiness", {
        x: 0.5, y: 3.2, w: 9, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });
      const cHeaders = ["Country", "AI Score", "Enterprise AI %", "Prospects", "Key Trends"];
      const cRows = aiCountry.slice(0, 6).map((c: any) => [
        c.country,
        `${c.score}/100`,
        `${c.enterpriseAIAdoptionPct}%`,
        String(c.prospectCount),
        (c.keyTrends || []).slice(0, 2).join("; ").substring(0, 60),
      ]);
      addTableSlide(slide, cHeaders, cRows, 0.5, 3.5, 9, [1.8, 1, 1.3, 1.1, 3.8]);
    }

    const diff = capAnalysis.nttDifferentiators;
    if (diff) {
      slide.addText("NTT DATA AI Differentiators", {
        x: 0.5, y: 4.7, w: 9, h: 0.25,
        fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });
      const diffItems = [
        diff.devTimeReduction && `Dev Time Reduction: ${diff.devTimeReduction}`,
        diff.costReduction && `Cost Reduction: ${diff.costReduction}`,
        diff.genaiDeployTime && `GenAI Deploy: ${diff.genaiDeployTime}`,
      ].filter(Boolean);
      slide.addText(diffItems.join("  |  "), { x: 0.5, y: 4.95, w: 9, h: 0.2, fontSize: 7, fontFace: FONT, color: COLORS.black });
    }

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 10: STRATEGIC FOCUS AREAS =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Strategic Focus Areas", "Prioritized by: Competitive Advantage (40%) + Capability (30%) + Market Demand (30%)");

    const focus = capAnalysis.strategicFocus || [];
    const headers = ["#", "Focus Area", "Position", "Advantage", "Capability", "Market Demand", "Focus Score", "Recommendation"];
    const rows = focus.map((f: any, i: number) => [
      String(i + 1),
      f.area,
      f.position,
      `${f.competitiveAdvantage}/100`,
      `${f.capabilityStrength}/100`,
      `${f.marketDemand}/100`,
      `${f.focusScore}/100`,
      f.recommendation,
    ]);
    addTableSlide(slide, headers, rows, 0.3, 1.0, 9.4, [0.4, 2.2, 0.9, 1, 1, 1.1, 1, 1.8]);

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 11: MARKET ANALYSIS — DEMAND RADAR =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "SAP Customer Demand Radar (2025–2027)", "Demand areas ranked by intensity — combining urgency, market growth, and prospect alignment");

    const alignment = execData.strategicAlignment || [];
    const headers = ["Demand Area", "Demand Intensity", "NTT Capability", "Gap", "Alignment", "Growth %", "Prospects", "Action"];
    const rows = alignment.map((a: any) => [
      a.area,
      `${a.demandIntensity}/100`,
      `${a.nttCapabilityScore}/100`,
      `${a.gap}`,
      a.alignment,
      `${a.marketGrowthPct}%`,
      String(a.matchingProspects),
      a.action,
    ]);
    addTableSlide(slide, headers, rows, 0.3, 1.0, 9.4, [2.2, 1.1, 1.1, 0.7, 1, 0.9, 0.9, 1.5]);

    slide.addText("SAP Ecosystem Trends — APAC Impact", {
      x: 0.5, y: 2.8, w: 9, h: 0.25,
      fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const trends = marketData.sapEcosystemTrends || [];
    const tHeaders = ["Trend", "Impact", "Description"];
    const tRows = trends.map((t: any) => [t.trend, t.impact, t.description]);
    addTableSlide(slide, tHeaders, tRows, 0.5, 3.1, 9, [2.5, 1, 5.5]);

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 12: MARKET ANALYSIS — COUNTRY MARKET SIZING =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Country SAP Services Market Sizing", "Market size, NTT influenceable revenue, and prospect distribution by country");

    const tam = execData.tamMethodology?.tam;
    addKpiBox(slide, 0.5, 1.0, 2.8, 0.75, "Total SAP TAM", `$${tam?.valueM ? (tam.valueM / 1000).toFixed(1) : '2.6'}B`, COLORS.nttBlue, "4 Countries — 2025");
    addKpiBox(slide, 3.5, 1.0, 2.8, 0.75, "NTT Influenceable", `$${execData.marketOpportunity?.influenceableMarketM}M`, COLORS.mediumBlue, `${Math.round((execData.marketOpportunity?.influenceableMarketM / tam?.valueM) * 100)}% of TAM`);
    addKpiBox(slide, 6.5, 1.0, 2.8, 0.75, "SAP LE Prospects", String(execData.marketOpportunity?.filteredProspects || 294), COLORS.emerald, `${execData.marketOpportunity?.migrationTargets} migration targets`);

    const countries = execData.countrySnapshot || [];
    const headers = ["Country", "Market $M", "CAGR", "Prospects", "Strategic", "AMS", "Migration", "Pipeline $M", "GTM Play"];
    const rows = countries.map((c: any) => [
      c.country,
      `$${c.marketSizeM}M`,
      `${c.cagr}%`,
      String(c.prospects),
      String(c.strategicAccounts),
      String(c.amsAccounts),
      String(c.migrationTargets),
      `$${c.pipelineM}M`,
      c.playName,
    ]);
    addTableSlide(slide, headers, rows, 0.3, 2.0, 9.4, [1.3, 1, 0.7, 0.9, 0.9, 0.7, 0.9, 1, 2]);

    const ams = marketData.amsInsights;
    if (ams) {
      slide.addText("AMS Cross-Reference Insights", {
        x: 0.5, y: 3.5, w: 9, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });
      slide.addText(
        `Total AMS Customers: ${ams.totalAMSCustomers}  |  Matched with SAP IB: ${ams.matchedWithSAP}  |  ` +
        `Not on Cloud: ${ams.notMovedToCloud}  |  Total Contract Value: €${Math.round(ams.totalContractValue / 1000000)}M`,
        { x: 0.5, y: 3.8, w: 9, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.black }
      );
    }

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 13: GTM PLAN — ACCOUNT TIERING =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Account Tiering", `${gtmData.summary?.totalProspectAccounts} SAP LE prospects segmented into 3 tiers by opportunity score`);

    const tiers = gtmData.tiers || [];
    tiers.forEach((tier: any, i: number) => {
      const x = 0.5 + i * 3.1;
      const tierColors: any = { Strategic: COLORS.nttGreen, Growth: COLORS.mediumBlue, Nurture: COLORS.amber };
      const color = tierColors[tier.tier] || COLORS.nttBlue;

      slide.addShape("rect" as any, { x, y: 1.0, w: 2.8, h: 2.8, fill: { color: COLORS.lightGray }, rectRadius: 0.05 });
      slide.addShape("rect" as any, { x, y: 1.0, w: 2.8, h: 0.04, fill: { color } });

      slide.addText(`Tier ${i + 1} — ${tier.tier}`, { x: x + 0.1, y: 1.1, w: 2.6, h: 0.25, fontSize: 11, fontFace: FONT, color, bold: true });
      slide.addText(`Score: ${tier.scoreRange}`, { x: x + 0.1, y: 1.35, w: 2.6, h: 0.15, fontSize: 7, fontFace: FONT, color: COLORS.gray });

      const stats = [
        `Accounts: ${tier.count}`,
        `Avg Score: ${tier.avgScore}`,
        `Existing: ${tier.existingCustomers}  |  Net New: ${tier.netNew}`,
        `Migration: ${tier.migrationTargets}`,
      ];
      stats.forEach((s, si) => {
        slide.addText(s, { x: x + 0.1, y: 1.55 + si * 0.2, w: 2.6, h: 0.18, fontSize: 7, fontFace: FONT, color: COLORS.black });
      });

      slide.addText("Top Industries:", { x: x + 0.1, y: 2.4, w: 2.6, h: 0.15, fontSize: 7, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      (tier.topIndustries || []).slice(0, 4).forEach((ind: any, ii: number) => {
        slide.addText(`• ${ind.name} (${ind.count})`, { x: x + 0.15, y: 2.55 + ii * 0.17, w: 2.5, h: 0.15, fontSize: 6, fontFace: FONT, color: COLORS.black });
      });

      slide.addText("Country Split:", { x: x + 0.1, y: 3.25, w: 2.6, h: 0.15, fontSize: 7, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      (tier.countryBreakdown || []).forEach((cb: any, ci: number) => {
        slide.addText(`${cb.country}: ${cb.count}`, { x: x + 0.15, y: 3.4 + ci * 0.15, w: 2.5, h: 0.13, fontSize: 6, fontFace: FONT, color: COLORS.black });
      });
    });

    const summary = gtmData.summary;
    slide.addText(
      `Total Pipeline: Prospect $${summary?.prospectPipelineM}M + AMS $${summary?.amsPipelineM}M = $${summary?.totalPipelineM}M  |  ` +
      `Expected Revenue: $${summary?.expectedRevenueY1M}M  |  Win Rate: ${summary?.blendedWinRatePct}%`,
      { x: 0.5, y: 4.2, w: 9, h: 0.25, fontSize: 8, fontFace: FONT, color: COLORS.gray }
    );

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 14: AMS UPSELL =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const ams = gtmData.amsUpsell;
    addSlideHeader(slide, "AMS Upsell Opportunity", "Existing managed services customers with cross-sell and upsell potential");

    addKpiBox(slide, 0.5, 1.0, 2.1, 0.75, "AMS Accounts", String(ams?.totalAccounts || 0), COLORS.nttBlue, `${ams?.notOnCloud || 0} not on cloud`);
    addKpiBox(slide, 2.8, 1.0, 2.1, 0.75, "Upsell Pipeline", `$${ams?.pipelineM || 0}M`, COLORS.mediumBlue, `$${ams?.avgDealSizeK}K avg deal`);
    addKpiBox(slide, 5.1, 1.0, 2.1, 0.75, "Expected Revenue", `$${ams?.expectedRevenueM || 0}M`, COLORS.emerald, `${ams?.winRatePct}% win rate`);
    addKpiBox(slide, 7.4, 1.0, 2.1, 0.75, "Matched SAP IB", String(ams?.matchedSapIB || 0), COLORS.nttGreen);

    const targets = ams?.topTargets || [];
    const headers = ["Account", "Country", "Contract €K", "On Cloud", "Category"];
    const rows = targets.slice(0, 10).map((t: any) => [
      t.name,
      t.country,
      `€${t.contractValueK}K`,
      t.moveToCloud,
      t.category,
    ]);
    addTableSlide(slide, headers, rows, 0.5, 2.0, 9, [3, 1.5, 1.3, 1, 1.5]);

    const countryBd = ams?.countryBreakdown || [];
    slide.addText("AMS by Country", { x: 0.5, y: 4.3, w: 9, h: 0.2, fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true });
    countryBd.forEach((c: any, i: number) => {
      addKpiBox(slide, 0.5 + i * 2.35, 4.5, 2.15, 0.55, c.country, String(c.count), COLORS.mediumBlue, `${c.notOnCloud} not on cloud`);
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE 15: COUNTRY GTM PLAYS =====
  {
    const plays = gtmData.countryPlays || [];
    for (const play of plays.slice(0, 4)) {
      pageNum++;
      const slide = pptx.addSlide();
      addSlideHeader(slide, `Country Play: ${play.country}`, `${play.playName} — ${play.leadOffering}`);

      addKpiBox(slide, 0.5, 1.0, 1.8, 0.65, "Accounts", String(play.totalAccounts), COLORS.nttBlue, `T1:${play.tier1Count} T2:${play.tier2Count}`);
      addKpiBox(slide, 2.5, 1.0, 1.8, 0.65, "Pipeline", `$${play.pipelineM}M`, COLORS.mediumBlue, `Rev: $${play.expectedRevenueM}M`);
      addKpiBox(slide, 4.5, 1.0, 1.8, 0.65, "Migration", String(play.migrationTargets), COLORS.emerald, `Existing: ${play.existingCustomers}`);
      addKpiBox(slide, 6.5, 1.0, 1.8, 0.65, "AMS", String(play.amsAccounts), COLORS.nttGreen);

      slide.addText("Quarterly Targets ($M)", { x: 0.5, y: 1.8, w: 9, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      const qt = play.quarterlyTargets || {};
      ["q1", "q2", "q3", "q4"].forEach((q, i) => {
        addKpiBox(slide, 0.5 + i * 2.35, 2.0, 2.15, 0.45, q.toUpperCase(), `$${qt[q] || 0}M`, COLORS.mediumBlue);
      });

      const attacks = play.attackPlans || [];
      if (attacks.length > 0) {
        slide.addText("Attack Plans by Demand Area", { x: 0.5, y: 2.6, w: 9, h: 0.2, fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true });
        const aHeaders = ["Demand Area", "Intensity", "Urgency", "T1", "T2", "Pipeline $M", "Tier 1 Tactic"];
        const aRows = attacks.slice(0, 5).map((a: any) => [
          a.demandArea,
          `${a.demandIntensity}/100`,
          a.urgency,
          String(a.tier1Targets),
          String(a.tier2Targets),
          `$${a.estimatedPipelineM}M`,
          a.tier1Tactic?.substring(0, 70) + "..." || "—",
        ]);
        addTableSlide(slide, aHeaders, aRows, 0.3, 2.85, 9.4, [1.8, 0.8, 0.8, 0.5, 0.5, 1, 4]);
      }

      const topTargets = play.topTargets || [];
      if (topTargets.length > 0) {
        slide.addText("Priority Targets", { x: 0.5, y: 4.5, w: 9, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.nttBlue, bold: true });
        const tgtText = topTargets.slice(0, 5).map((t: any) => `${t.name} (${t.industry}, Score: ${t.score})`).join("  |  ");
        slide.addText(tgtText, { x: 0.5, y: 4.7, w: 9, h: 0.25, fontSize: 7, fontFace: FONT, color: COLORS.black });
      }

      addFooter(slide, pptx, pageNum);
    }
  }

  // ===== SLIDE: WIN/LOSS ANALYSIS =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const wl = gtmData.winLossAnalysis;
    addSlideHeader(slide, "Win/Loss Analysis", "Analysis of lost deals — patterns, categories, and recovery targets");

    if (wl) {
      addKpiBox(slide, 0.5, 1.0, 2.1, 0.75, "Deals Analyzed", String(wl.totalLosses), COLORS.nttBlue);
      addKpiBox(slide, 2.8, 1.0, 2.1, 0.75, "TCV Lost", `$${wl.totalTCVM}M`, COLORS.red);
      addKpiBox(slide, 5.1, 1.0, 2.1, 0.75, "Predictable", `${wl.predictability?.predictablePct || 0}%`, COLORS.amber, "Could have been prevented");
      addKpiBox(slide, 7.4, 1.0, 2.1, 0.75, "Recovery Targets", String((wl.postLossTargets || []).length), COLORS.nttGreen);

      slide.addText("Why We Lose — Loss Category Breakdown", {
        x: 0.5, y: 2.0, w: 9, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });

      const cats = wl.lossCategories || [];
      const catHeaders = ["Category", "Count", "% of Losses", "Avg TCV $K"];
      const catRows = cats.map((c: any) => [c.category, String(c.count), `${c.pct}%`, `$${Math.round(c.avgTCVK || 0)}K`]);
      addTableSlide(slide, catHeaders, catRows, 0.5, 2.3, 4.2, [1.5, 0.7, 1, 1]);

      slide.addText("Losses by Country", {
        x: 5.0, y: 2.0, w: 4.5, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });

      const countryLosses = wl.countryLosses || [];
      const clHeaders = ["Country", "Deals", "TCV $M"];
      const clRows = countryLosses.map((c: any) => [c.country, String(c.count), `$${c.tcvM}M`]);
      addTableSlide(slide, clHeaders, clRows, 5.2, 2.3, 4, [1.8, 0.8, 1]);

      const lobLosses = wl.lobLosses || [];
      if (lobLosses.length > 0) {
        slide.addText("Service Line Losses", {
          x: 5.0, y: 3.2, w: 4.5, h: 0.2,
          fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true,
        });
        const lobHeaders = ["Service Line", "Count", "%"];
        const lobRows = lobLosses.map((l: any) => [l.lob, String(l.count), `${l.pct}%`]);
        addTableSlide(slide, lobHeaders, lobRows, 5.2, 3.45, 4, [2, 0.8, 0.8]);
      }

      const implications = wl.gtmImplications || [];
      if (implications.length > 0) {
        slide.addText("GTM Implications", {
          x: 0.5, y: 3.2, w: 4.2, h: 0.2,
          fontSize: 9, fontFace: FONT, color: COLORS.amber, bold: true,
        });
        implications.forEach((imp: string, i: number) => {
          slide.addText(`• ${imp}`, { x: 0.7, y: 3.45 + i * 0.2, w: 4, h: 0.18, fontSize: 7, fontFace: FONT, color: COLORS.black });
        });
      }

      const postLoss = wl.postLossTargets || [];
      if (postLoss.length > 0) {
        slide.addText("Post-Loss Recovery Targets", {
          x: 0.5, y: 4.5, w: 9, h: 0.2,
          fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true,
        });
        const plHeaders = ["Account", "Country", "Lost Service", "Recovery Opportunity"];
        const plRows = postLoss.slice(0, 5).map((p: any) => [
          p.accountName,
          p.country,
          `${p.lostService || "—"}`,
          (p.postLossOpportunity || "—").substring(0, 60),
        ]);
        addTableSlide(slide, plHeaders, plRows, 0.3, 4.7, 9.4, [2.8, 1.2, 1.4, 4]);
      }
    } else {
      slide.addText("Win/Loss data not available", { x: 0.5, y: 2, w: 9, h: 0.5, fontSize: 14, fontFace: FONT, color: COLORS.gray, align: "center" });
    }

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE: SALES EFFORT MODEL =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "Sales Effort & Team Scale-Up", "Required team composition and investment for Y1 GTM execution");

    const roles = gtmData.salesEffort?.roles || [];
    const headers = ["Role", "Headcount", "Avg Cost $K", "Total Cost $K", "Rationale"];
    const rows = roles.map((r: any) => [
      r.role,
      String(r.count),
      `$${r.avgCostK}K`,
      `$${r.totalCostK}K`,
      r.rationale?.substring(0, 70) || "—",
    ]);
    addTableSlide(slide, headers, rows, 0.5, 1.0, 9, [2.2, 1, 1, 1.2, 3.6]);

    const totalHC = roles.reduce((s: number, r: any) => s + (r.count || 0), 0);
    const totalCost = roles.reduce((s: number, r: any) => s + (r.totalCostK || 0), 0);
    slide.addText(`Total: ${totalHC} headcount  |  $${totalCost}K investment`, {
      x: 0.5, y: 2.8, w: 9, h: 0.25,
      fontSize: 9, fontFace: FONT, color: COLORS.nttBlue, bold: true,
    });

    const playbook = gtmData.outreachPlaybook;
    if (playbook) {
      slide.addText("Customer Outreach Playbook", {
        x: 0.5, y: 3.2, w: 9, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });

      const expandSteps = playbook.expand || [];
      const acquireSteps = playbook.acquire || [];
      const allSteps = [...expandSteps.slice(0, 4), ...acquireSteps.slice(0, 4)];

      if (allSteps.length > 0) {
        const pbHeaders = ["Step", "Week", "Channel", "Action", "Owner"];
        const pbRows = allSteps.map((s: any) => [
          s.step || s.name || "—",
          s.week || "—",
          s.channel || "—",
          (s.action || "—").substring(0, 60),
          s.owner || "—",
        ]);
        addTableSlide(slide, pbHeaders, pbRows, 0.5, 3.5, 9, [1.5, 0.7, 1.2, 4, 1.5]);
      }
    }

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE: 3-YEAR PIPELINE ROADMAP =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    addSlideHeader(slide, "3-Year Pipeline Roadmap", "FY26–FY28 strategic evolution and growth trajectory");

    const annual = gtmData.annualSummary || [];
    annual.forEach((yr: any, i: number) => {
      const x = 0.5 + i * 3.1;
      slide.addShape("rect" as any, { x, y: 1.0, w: 2.8, h: 3.0, fill: { color: COLORS.lightGray }, rectRadius: 0.05 });
      slide.addShape("rect" as any, { x, y: 1.0, w: 2.8, h: 0.04, fill: { color: COLORS.nttBlue } });

      slide.addText(yr.year, { x: x + 0.1, y: 1.1, w: 2.6, h: 0.25, fontSize: 14, fontFace: FONT, color: COLORS.nttBlue, bold: true });
      slide.addText(yr.theme || "", { x: x + 0.1, y: 1.35, w: 2.6, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.gray, italic: true });
      slide.addText(yr.period || "", { x: x + 0.1, y: 1.55, w: 2.6, h: 0.15, fontSize: 7, fontFace: FONT, color: COLORS.gray });

      const metrics = [
        { label: "Pipeline", value: `$${yr.pipelineM}M` },
        { label: "Revenue", value: `$${yr.revenueM}M` },
        { label: "Win Rate", value: `${yr.winRatePct}%` },
        { label: "Headcount", value: String(yr.headcount) },
        { label: "Investment", value: `$${yr.investmentK}K` },
        { label: "Market Capture", value: `${yr.marketCapturePct}%` },
        { label: "T1 Penetration", value: `${yr.t1PenetrationPct}%` },
        { label: "Growth", value: yr.pipelineGrowth?.substring(0, 25) || "—" },
      ];
      metrics.forEach((m, mi) => {
        slide.addText(`${m.label}: ${m.value}`, {
          x: x + 0.1, y: 1.75 + mi * 0.2, w: 2.6, h: 0.18,
          fontSize: 7, fontFace: FONT, color: COLORS.black,
        });
      });
    });

    addFooter(slide, pptx, pageNum);
  }

  // ===== SLIDE: ROI SUMMARY =====
  {
    pageNum++;
    const slide = pptx.addSlide();
    const roi = gtmData.roi;
    addSlideHeader(slide, "Investment vs. Return (ROI)", "Financial summary of the GTM plan — Year 1 and 3-Year cumulative");

    if (roi) {
      addKpiBox(slide, 0.5, 1.0, 2.1, 0.85, "Y1 Investment", `$${roi.totalInvestmentK}K`, COLORS.nttBlue, `${gtmData.summary?.totalHeadcount || 53} headcount`);
      addKpiBox(slide, 2.8, 1.0, 2.1, 0.85, "Y1 Pipeline", `$${roi.totalPipelineM}M`, COLORS.mediumBlue, `${roi.pipelineToInvestmentRatio}x ratio`);
      addKpiBox(slide, 5.1, 1.0, 2.1, 0.85, "Y1 Revenue", `$${roi.expectedRevenueY1M}M`, COLORS.emerald, `${roi.revenuePerHeadK}K/head`);
      addKpiBox(slide, 7.4, 1.0, 2.1, 0.85, "Y1 ROI", `${roi.roiPct}%`, COLORS.nttGreen, `Market: ${roi.marketCaptureTargetPct}%`);

      slide.addText("3-Year Cumulative", {
        x: 0.5, y: 2.1, w: 9, h: 0.25,
        fontSize: 11, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });

      const threeYear = roi.threeYear || {};
      addKpiBox(slide, 0.5, 2.4, 2.1, 0.85, "3Y Investment", `$${threeYear.totalInvestmentK || 28084}K`, COLORS.nttBlue);
      addKpiBox(slide, 2.8, 2.4, 2.1, 0.85, "3Y Pipeline", `$${threeYear.totalPipelineM || gtmData.summary?.threeYearPipelineM}M`, COLORS.mediumBlue, `${threeYear.pipelineToInvestmentRatio || '—'}x ratio`);
      addKpiBox(slide, 5.1, 2.4, 2.1, 0.85, "3Y Revenue", `$${threeYear.totalRevenueM || gtmData.summary?.threeYearRevenueM}M`, COLORS.emerald);
      addKpiBox(slide, 7.4, 2.4, 2.1, 0.85, "3Y ROI", `${threeYear.roiPct || execData.gtmSummary?.roi3YPct}%`, COLORS.nttGreen);

      slide.addText("ROI Formula: ROI = ((Revenue − Investment) / Investment) × 100", {
        x: 0.5, y: 3.5, w: 9, h: 0.2,
        fontSize: 8, fontFace: FONT, color: COLORS.gray,
      });

      slide.addText("Key Takeaways", {
        x: 0.5, y: 3.9, w: 9, h: 0.25,
        fontSize: 10, fontFace: FONT, color: COLORS.nttBlue, bold: true,
      });

      const takeaways = [
        `$${roi.totalInvestmentK}K Y1 investment generates $${roi.expectedRevenueY1M}M revenue — ${roi.roiPct}% ROI`,
        `Pipeline-to-investment ratio of ${roi.pipelineToInvestmentRatio}x demonstrates strong capital efficiency`,
        `3-year cumulative revenue of $${gtmData.summary?.threeYearRevenueM}M from $${gtmData.summary?.threeYearPipelineM}M pipeline`,
        `Market capture grows from ${roi.marketCaptureTargetPct}% to ${(gtmData.annualSummary || [])[2]?.marketCapturePct || 38.5}% by FY28`,
      ];
      takeaways.forEach((t, i) => {
        slide.addText(`• ${t}`, { x: 0.7, y: 4.2 + i * 0.22, w: 8.5, h: 0.2, fontSize: 8, fontFace: FONT, color: COLORS.black });
      });
    }

    addFooter(slide, pptx, pageNum);
  }

  const buffer = await pptx.write({ outputType: "nodebuffer" });
  return buffer as Buffer;
}
