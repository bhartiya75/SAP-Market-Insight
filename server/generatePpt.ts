import PptxGenJSModule from "pptxgenjs";
const PptxGenJS = (PptxGenJSModule as any).default || PptxGenJSModule;

// ── Design System ──────────────────────────────────────────────
const C = {
  navy:       "001A3D",
  blue:       "003087",
  lightBlue:  "0066CC",
  skyBlue:    "4A90D9",
  accent:     "00A651",
  accentDark: "008C44",
  teal:       "0097A7",
  white:      "FFFFFF",
  offWhite:   "F7F9FC",
  lightGray:  "EDF1F7",
  midGray:    "B0BEC5",
  darkGray:   "546E7A",
  charcoal:   "263238",
  black:      "1B2631",
  red:        "E53935",
  amber:      "FB8C00",
  emerald:    "43A047",
  purple:     "7E57C2",
  border:     "CFD8DC",
  cardBg:     "F0F4F8",
  stripeBg:   "E3EBF3",
};

const TITLE_FONT = "Calibri Light";
const BODY_FONT = "Calibri";
const SLIDE_W = 13.33; // widescreen
const SLIDE_H = 7.5;
const MARGIN = 0.6;
const CONTENT_W = SLIDE_W - MARGIN * 2;

// ── Reusable Components ────────────────────────────────────────

function addBrandBar(slide: any) {
  // Top navy bar
  slide.addShape("rect" as any, { x: 0, y: 0, w: SLIDE_W, h: 0.06, fill: { color: C.blue } });
  // Accent stripe
  slide.addShape("rect" as any, { x: 0, y: 0.06, w: SLIDE_W, h: 0.03, fill: { color: C.accent } });
}

function addContentHeader(slide: any, title: string, subtitle?: string) {
  addBrandBar(slide);
  slide.addText(title, {
    x: MARGIN, y: 0.25, w: CONTENT_W, h: 0.55,
    fontSize: 26, fontFace: TITLE_FONT, color: C.navy, bold: true,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: MARGIN, y: 0.75, w: CONTENT_W, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.darkGray,
    });
  }
  // Separator line
  slide.addShape("rect" as any, { x: MARGIN, y: 1.05, w: CONTENT_W, h: 0.015, fill: { color: C.border } });
}

function addPageFooter(slide: any, pageNum: number, totalLabel?: string) {
  // Bottom line
  slide.addShape("rect" as any, { x: 0, y: SLIDE_H - 0.35, w: SLIDE_W, h: 0.01, fill: { color: C.border } });
  slide.addText("NTT DATA Business Solutions  |  Confidential", {
    x: MARGIN, y: SLIDE_H - 0.32, w: 5, h: 0.25,
    fontSize: 8, fontFace: BODY_FONT, color: C.midGray,
  });
  slide.addText(`${pageNum}`, {
    x: SLIDE_W - MARGIN - 1, y: SLIDE_H - 0.32, w: 1, h: 0.25,
    fontSize: 8, fontFace: BODY_FONT, color: C.midGray, align: "right",
  });
}

function addMetricCard(
  slide: any, x: number, y: number, w: number, h: number,
  label: string, value: string, accentColor: string, sublabel?: string
) {
  // Card background
  slide.addShape("rect" as any, {
    x, y, w, h,
    fill: { color: C.white },
    shadow: { type: "outer", blur: 4, offset: 1, color: "00000020", opacity: 0.12 },
    rectRadius: 0.06,
  });
  // Left accent bar
  slide.addShape("rect" as any, {
    x, y, w: 0.06, h,
    fill: { color: accentColor },
    rectRadius: 0.03,
  });
  // Label
  slide.addText(label.toUpperCase(), {
    x: x + 0.2, y: y + 0.1, w: w - 0.3, h: 0.22,
    fontSize: 8, fontFace: BODY_FONT, color: C.darkGray, bold: true,
    letterSpacing: 0.5,
  });
  // Value
  slide.addText(value, {
    x: x + 0.2, y: y + 0.3, w: w - 0.3, h: 0.4,
    fontSize: 22, fontFace: TITLE_FONT, color: C.navy, bold: true,
  });
  // Sublabel
  if (sublabel) {
    slide.addText(sublabel, {
      x: x + 0.2, y: y + h - 0.28, w: w - 0.3, h: 0.2,
      fontSize: 8, fontFace: BODY_FONT, color: C.darkGray,
    });
  }
}

function addStyledTable(
  slide: any, headers: string[], rows: string[][],
  x: number, y: number, colWidths: number[]
) {
  const tableData = [
    headers.map(h => ({
      text: h,
      options: {
        fontSize: 9, bold: true, color: C.white,
        fill: { color: C.blue }, fontFace: BODY_FONT,
        align: "left" as const, valign: "middle" as const,
        margin: [4, 6, 4, 6] as any,
      },
    })),
    ...rows.map((row, i) =>
      row.map(cell => ({
        text: cell,
        options: {
          fontSize: 8.5, color: C.charcoal,
          fill: { color: i % 2 === 0 ? C.white : C.offWhite },
          fontFace: BODY_FONT,
          valign: "middle" as const,
          margin: [3, 6, 3, 6] as any,
        },
      }))
    ),
  ];
  slide.addTable(tableData, {
    x, y, colW: colWidths,
    border: { pt: 0.5, color: C.border },
    rowH: 0.3,
  });
}

function addSectionDivider(pptx: any, sectionNum: number, title: string, subtitle: string, pageNum: number) {
  const slide = pptx.addSlide();
  slide.background = { fill: C.navy };
  // Decorative accent bar
  slide.addShape("rect" as any, { x: 0, y: 3.2, w: 1.5, h: 0.06, fill: { color: C.accent } });
  // Section number
  slide.addText(`0${sectionNum}`, {
    x: MARGIN, y: 2.2, w: 3, h: 0.6,
    fontSize: 36, fontFace: TITLE_FONT, color: C.accent, bold: true,
  });
  // Title
  slide.addText(title, {
    x: MARGIN, y: 3.5, w: 10, h: 0.7,
    fontSize: 32, fontFace: TITLE_FONT, color: C.white, bold: true,
  });
  // Subtitle
  slide.addText(subtitle, {
    x: MARGIN, y: 4.2, w: 10, h: 0.4,
    fontSize: 14, fontFace: BODY_FONT, color: C.skyBlue,
  });
  addPageFooter(slide, pageNum);
  return slide;
}

function addHorizBar(slide: any, x: number, y: number, maxW: number, h: number, pct: number, color: string) {
  // Background bar
  slide.addShape("rect" as any, { x, y, w: maxW, h, fill: { color: C.lightGray }, rectRadius: h / 2 });
  // Fill bar
  const fillW = Math.max(maxW * (pct / 100), 0.1);
  slide.addShape("rect" as any, { x, y, w: fillW, h, fill: { color }, rectRadius: h / 2 });
}


// ── Main Export ────────────────────────────────────────────────
export async function generatePptx(execData: any, capData: any, capAnalysis: any, marketData: any, gtmData: any): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "NTT DATA Business Solutions";
  pptx.title = "SAP APAC Large Enterprise — Market Analysis & GTM Strategy FY26–FY28";
  let pg = 0;

  // ═══════════════════════════════════════════════════════════════
  // SLIDE 1: TITLE
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    slide.background = { fill: C.navy };

    // Decorative shapes
    slide.addShape("rect" as any, { x: 0, y: 0, w: SLIDE_W, h: 0.08, fill: { color: C.accent } });
    slide.addShape("rect" as any, { x: 0, y: SLIDE_H - 1.2, w: SLIDE_W, h: 1.2, fill: { color: C.blue } });

    // Main title
    slide.addText("SAP Market Analysis &\nGo-to-Market Strategy", {
      x: MARGIN + 0.3, y: 1.4, w: 10, h: 1.6,
      fontSize: 40, fontFace: TITLE_FONT, color: C.white, bold: true,
      lineSpacingMultiple: 1.1,
    });

    // Subtitle
    slide.addText("APAC Large Enterprise  |  Singapore  |  Malaysia  |  Indonesia  |  Australia/NZ", {
      x: MARGIN + 0.3, y: 3.1, w: 10, h: 0.45,
      fontSize: 16, fontFace: BODY_FONT, color: C.skyBlue,
    });

    // Accent line
    slide.addShape("rect" as any, { x: MARGIN + 0.3, y: 3.65, w: 2, h: 0.05, fill: { color: C.accent } });

    // Company
    slide.addText("NTT DATA Business Solutions", {
      x: MARGIN + 0.3, y: 3.85, w: 8, h: 0.35,
      fontSize: 14, fontFace: BODY_FONT, color: C.white, bold: true,
    });
    slide.addText("FY26–FY28 Strategic Plan", {
      x: MARGIN + 0.3, y: 4.2, w: 8, h: 0.3,
      fontSize: 12, fontFace: BODY_FONT, color: C.skyBlue,
    });

    const mo = execData.marketOpportunity || {};
    const gtm = execData.gtmSummary || {};

    // Bottom bar stats
    const stats = [
      { label: "SAP LE Prospects", value: String(mo.filteredProspects || 294) },
      { label: "Influenceable Market", value: `$${mo.influenceableMarketM || 447.9}M` },
      { label: "Y1 Pipeline", value: `$${gtm.pipelineY1M || 248.6}M` },
      { label: "3-Year Revenue", value: `$${gtm.threeYearRevenueM || 425.3}M` },
    ];
    stats.forEach((s, i) => {
      const sx = MARGIN + 0.3 + i * 3;
      slide.addText(s.label, { x: sx, y: SLIDE_H - 1.05, w: 2.8, h: 0.2, fontSize: 9, fontFace: BODY_FONT, color: C.skyBlue });
      slide.addText(s.value, { x: sx, y: SLIDE_H - 0.85, w: 2.8, h: 0.35, fontSize: 22, fontFace: TITLE_FONT, color: C.white, bold: true });
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE 2: AGENDA / TABLE OF CONTENTS
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Agenda", "Presentation Overview");

    const sections = [
      { num: "01", title: "Executive Summary", desc: "Company overview, market snapshot, and key metrics" },
      { num: "02", title: "Market Opportunity", desc: "TAM analysis, influenceable market, and country breakdown" },
      { num: "03", title: "Capability Assessment", desc: "Service strength index, industry positioning, competitive landscape" },
      { num: "04", title: "Go-to-Market Strategy", desc: "Account tiering, country plays, AMS upsell, and attack plans" },
      { num: "05", title: "Win/Loss Analysis", desc: "Loss patterns, recovery targets, and GTM implications" },
      { num: "06", title: "Financial Plan & ROI", desc: "Investment case, 3-year roadmap, and return analysis" },
    ];

    sections.forEach((s, i) => {
      const sy = 1.3 + i * 0.9;
      // Number circle
      slide.addShape("rect" as any, {
        x: MARGIN + 0.1, y: sy, w: 0.65, h: 0.65,
        fill: { color: i === 0 ? C.blue : C.offWhite },
        rectRadius: 0.08,
      });
      slide.addText(s.num, {
        x: MARGIN + 0.1, y: sy, w: 0.65, h: 0.65,
        fontSize: 16, fontFace: TITLE_FONT, color: i === 0 ? C.white : C.blue,
        bold: true, align: "center", valign: "middle",
      });
      // Title
      slide.addText(s.title, {
        x: MARGIN + 1.0, y: sy + 0.02, w: 8, h: 0.3,
        fontSize: 16, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      // Description
      slide.addText(s.desc, {
        x: MARGIN + 1.0, y: sy + 0.32, w: 8, h: 0.25,
        fontSize: 10, fontFace: BODY_FONT, color: C.darkGray,
      });
      // Divider
      if (i < sections.length - 1) {
        slide.addShape("rect" as any, { x: MARGIN + 1.0, y: sy + 0.72, w: 10, h: 0.005, fill: { color: C.border } });
      }
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 1 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 1, "Executive Summary", "NTT DATA Business Solutions — Company Overview & Strategic Position", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE 3: COMPANY SNAPSHOT
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    const cs = execData.companySnapshot || {};
    addContentHeader(slide, "Company Snapshot", "NTT DATA Business Solutions at a Glance");

    const stats = [
      { label: "Annual Revenue", value: cs.revenue || "€1.85B", color: C.blue },
      { label: "Employees", value: cs.employees || "16,700+", color: C.lightBlue },
      { label: "SAP Consultants", value: cs.consultants || "14,400+", color: C.teal },
      { label: "SAP Partner Status", value: cs.sapPartnerStatus || "Platinum", color: C.accent },
      { label: "Countries", value: cs.countries || "30+", color: C.blue },
      { label: "Global Customers", value: cs.globalCustomers || "10,000+", color: C.lightBlue },
      { label: "Data Centers", value: String(cs.datacenters || 10), color: C.teal },
      { label: "NTT Group Revenue", value: cs.nttGroupRevenue || "$93B", color: C.accent },
    ];

    stats.forEach((s, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      addMetricCard(slide, MARGIN + col * 3.05, 1.25 + row * 1.15, 2.85, 1.0, s.label, s.value, s.color);
    });

    // Awards section
    slide.addShape("rect" as any, {
      x: MARGIN, y: 3.7, w: CONTENT_W, h: 1.8,
      fill: { color: C.offWhite }, rectRadius: 0.08,
    });
    slide.addText("INDUSTRY RECOGNITION & AWARDS", {
      x: MARGIN + 0.3, y: 3.85, w: 8, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.blue, bold: true,
    });

    const awards = cs.awards || [];
    awards.forEach((award: string, i: number) => {
      slide.addShape("rect" as any, {
        x: MARGIN + 0.3, y: 4.25 + i * 0.35, w: 0.08, h: 0.08,
        fill: { color: C.accent },
      });
      slide.addText(award, {
        x: MARGIN + 0.55, y: 4.2 + i * 0.35, w: 10, h: 0.28,
        fontSize: 10, fontFace: BODY_FONT, color: C.charcoal,
      });
    });

    slide.addText("APAC Focus: Singapore  |  Malaysia  |  Indonesia  |  Australia/NZ", {
      x: MARGIN, y: 5.7, w: CONTENT_W, h: 0.25,
      fontSize: 10, fontFace: BODY_FONT, color: C.darkGray, italic: true, align: "center",
    });

    addPageFooter(slide, pg);
  }


  // ═══════════════════════════════════════════════════════════════
  // SECTION 2 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 2, "Market Opportunity", "TAM Analysis, Influenceable Market & Country Landscape", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: MARKET OPPORTUNITY FUNNEL
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    const mo = execData.marketOpportunity || {};
    const gtm = execData.gtmSummary || {};
    const tam = execData.tamMethodology || {};
    addContentHeader(slide, "Market Opportunity Funnel", "TAM to Revenue — Progressive Market Narrowing");

    // Funnel stages as cards
    const funnelStages = [
      { label: "Total SAP TAM", value: `$${((tam.tam?.valueM || 2618) / 1000).toFixed(1)}B`, sub: tam.tam?.source || "4 APAC Countries", color: C.blue },
      { label: "Influenceable Market", value: `$${mo.influenceableMarketM || 447.9}M`, sub: `${Math.round(((mo.influenceableMarketM || 447.9) / (tam.tam?.valueM || 2618)) * 100)}% of TAM`, color: C.lightBlue },
      { label: "Y1 Pipeline", value: `$${gtm.pipelineY1M || 248.6}M`, sub: `${gtm.blendedWinRatePct || 33.8}% Win Rate`, color: C.teal },
      { label: "Y1 Revenue Target", value: `$${gtm.revenueY1M || 84}M`, sub: `${Math.round(((gtm.revenueY1M || 84) / (mo.influenceableMarketM || 447.9)) * 100)}% Market Capture`, color: C.accent },
    ];
    funnelStages.forEach((s, i) => {
      const fw = 2.7;
      const fx = MARGIN + 0.1 + i * (fw + 0.2);
      addMetricCard(slide, fx, 1.25, fw, 1.15, s.label, s.value, s.color, s.sub);
      // Arrow between cards
      if (i < funnelStages.length - 1) {
        slide.addText(">>>", {
          x: fx + fw, y: 1.55, w: 0.25, h: 0.5,
          fontSize: 14, fontFace: BODY_FONT, color: C.midGray, align: "center", valign: "middle",
        });
      }
    });

    // Formula
    slide.addShape("rect" as any, {
      x: MARGIN, y: 2.65, w: CONTENT_W, h: 0.5,
      fill: { color: C.offWhite }, rectRadius: 0.06,
    });
    slide.addText("METHODOLOGY", {
      x: MARGIN + 0.2, y: 2.68, w: 2, h: 0.2,
      fontSize: 8, fontFace: BODY_FONT, color: C.blue, bold: true,
    });
    slide.addText(tam.influenceable?.formula || "TAM x LE share (~35%) x SAP IB penetration (~65%) x competitive positioning (~75%)", {
      x: MARGIN + 0.2, y: 2.88, w: CONTENT_W - 0.4, h: 0.2,
      fontSize: 9, fontFace: BODY_FONT, color: C.charcoal,
    });

    // Country TAM breakdown table
    slide.addText("COUNTRY TAM BREAKDOWN", {
      x: MARGIN, y: 3.35, w: 6, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
    });

    const countryBreakdown = tam.tam?.countryBreakdown || [];
    addStyledTable(
      slide,
      ["Country", "Market Size", "Characteristic"],
      countryBreakdown.map((c: any) => [c.country, `$${c.marketM}M`, c.note]),
      MARGIN, 3.7, [2.5, 1.8, 7.8]
    );

    // 3-Year trajectory
    slide.addText("3-YEAR GROWTH TRAJECTORY", {
      x: MARGIN, y: 5.2, w: 6, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
    });
    const roadmap = gtm.annualRoadmap || [];
    roadmap.forEach((yr: any, i: number) => {
      const rx = MARGIN + i * 4.1;
      addMetricCard(slide, rx, 5.55, 3.8, 0.85, yr.year, `$${yr.pipelineM}M Pipeline  /  $${yr.revenueM}M Revenue`, [C.blue, C.teal, C.accent][i], `Win Rate: ${yr.winRatePct}%  |  T1 Pen: ${yr.t1PenetrationPct}%`);
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: COUNTRY LANDSCAPE
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Country Landscape", "Market Sizing & Prospect Distribution Across 4 Target Countries");

    const countries = execData.countrySnapshot || [];
    const cardW = 5.9;
    const cardH = 2.5;

    countries.forEach((c: any, i: number) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = MARGIN + col * (cardW + 0.3);
      const cy = 1.25 + row * (cardH + 0.2);

      // Card
      slide.addShape("rect" as any, {
        x: cx, y: cy, w: cardW, h: cardH,
        fill: { color: C.white },
        shadow: { type: "outer", blur: 3, offset: 1, color: "00000015", opacity: 0.08 },
        rectRadius: 0.06,
      });

      // Country header bar
      slide.addShape("rect" as any, { x: cx, y: cy, w: cardW, h: 0.45, fill: { color: C.blue }, rectRadius: 0.06 });
      slide.addShape("rect" as any, { x: cx, y: cy + 0.35, w: cardW, h: 0.1, fill: { color: C.blue } });
      slide.addText(c.country, {
        x: cx + 0.2, y: cy + 0.02, w: 3, h: 0.4,
        fontSize: 14, fontFace: BODY_FONT, color: C.white, bold: true,
      });
      slide.addText(`$${c.marketSizeM}M Market  |  CAGR: ${c.cagr}%`, {
        x: cx + 3.2, y: cy + 0.05, w: 2.5, h: 0.35,
        fontSize: 9, fontFace: BODY_FONT, color: C.skyBlue, align: "right",
      });

      // Stats grid
      const miniStats = [
        { l: "Prospects", v: String(c.prospects) },
        { l: "Strategic", v: String(c.strategicAccounts) },
        { l: "AMS", v: String(c.amsAccounts) },
        { l: "Migration", v: String(c.migrationTargets) },
      ];
      miniStats.forEach((ms, mi) => {
        const mx = cx + 0.2 + mi * 1.35;
        slide.addText(ms.l, { x: mx, y: cy + 0.55, w: 1.2, h: 0.18, fontSize: 7, fontFace: BODY_FONT, color: C.darkGray });
        slide.addText(ms.v, { x: mx, y: cy + 0.72, w: 1.2, h: 0.28, fontSize: 15, fontFace: TITLE_FONT, color: C.navy, bold: true });
      });

      // Bottom info
      slide.addShape("rect" as any, { x: cx + 0.15, y: cy + 1.1, w: cardW - 0.3, h: 0.01, fill: { color: C.border } });
      slide.addText(`Existing Customers: ${c.existingCustomers}`, {
        x: cx + 0.2, y: cy + 1.2, w: 3, h: 0.2,
        fontSize: 9, fontFace: BODY_FONT, color: C.charcoal,
      });
      slide.addText(`Pipeline: $${c.pipelineM}M`, {
        x: cx + 0.2, y: cy + 1.45, w: 3, h: 0.2,
        fontSize: 9, fontFace: BODY_FONT, color: C.charcoal, bold: true,
      });
      slide.addText(`GTM Play: ${c.playName}`, {
        x: cx + 0.2, y: cy + 1.7, w: cardW - 0.4, h: 0.2,
        fontSize: 9, fontFace: BODY_FONT, color: C.blue, italic: true,
      });
    });

    addPageFooter(slide, pg);
  }


  // ═══════════════════════════════════════════════════════════════
  // SECTION 3 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 3, "Capability Assessment", "Service Strength, Industry Positioning & Competitive Landscape", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: CAPABILITY STRENGTH INDEX
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Capability Strength Index (CSI)", "CSI = Market Demand (30%) + Customer Base (25%) + AMS Presence (20%) + Skill Profile (25%)");

    const services = capAnalysis.serviceAreaIndex || [];

    // Visual bar chart style
    services.slice(0, 10).forEach((s: any, i: number) => {
      const sy = 1.25 + i * 0.45;
      // Service name
      slide.addText(s.service, {
        x: MARGIN, y: sy, w: 3.2, h: 0.35,
        fontSize: 9, fontFace: BODY_FONT, color: C.charcoal, valign: "middle",
      });
      // Score bar
      addHorizBar(slide, MARGIN + 3.3, sy + 0.08, 5.5, 0.2, s.score, C.blue);
      // Score label
      slide.addText(`${s.score}/100`, {
        x: MARGIN + 8.9, y: sy, w: 0.8, h: 0.35,
        fontSize: 9, fontFace: BODY_FONT, color: C.navy, bold: true, valign: "middle",
      });
      // Win probability
      slide.addText(`${s.winProbabilityPct}% win`, {
        x: MARGIN + 9.7, y: sy, w: 1, h: 0.35,
        fontSize: 8, fontFace: BODY_FONT, color: C.accent, valign: "middle",
      });
      // Skill score
      slide.addText(`Skill: ${s.skillProfileScore}`, {
        x: MARGIN + 10.7, y: sy, w: 1, h: 0.35,
        fontSize: 8, fontFace: BODY_FONT, color: C.darkGray, valign: "middle",
      });
    });

    // Actions to Win section
    slide.addShape("rect" as any, {
      x: MARGIN, y: 5.85, w: CONTENT_W, h: 0.01, fill: { color: C.border },
    });
    slide.addText("TOP ACTIONS TO WIN", {
      x: MARGIN, y: 5.95, w: 4, h: 0.25,
      fontSize: 10, fontFace: BODY_FONT, color: C.blue, bold: true,
    });
    let actX = MARGIN;
    services.slice(0, 3).forEach((s: any, si: number) => {
      const colW = CONTENT_W / 3;
      slide.addText(s.service, {
        x: actX + si * colW, y: 6.2, w: colW - 0.2, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      (s.actions || []).slice(0, 2).forEach((a: string, ai: number) => {
        slide.addText(`- ${a.substring(0, 80)}`, {
          x: actX + si * colW, y: 6.4 + ai * 0.22, w: colW - 0.2, h: 0.2,
          fontSize: 7, fontFace: BODY_FONT, color: C.charcoal,
        });
      });
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: INDUSTRY STRENGTH
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Industry Strength Index", "Ranked by: Prospect Pool (35%) + Migration Rate (35%) + NTT Customers (30%)");

    const industries = capAnalysis.industryStrengthIndex || [];
    const colors = [C.accent, C.blue, C.teal, C.lightBlue, C.purple, C.amber, C.darkGray];

    industries.slice(0, 7).forEach((ind: any, i: number) => {
      const iy = 1.25 + i * 0.65;
      // Industry name
      slide.addText(ind.industry, {
        x: MARGIN, y: iy, w: 2.5, h: 0.45,
        fontSize: 10, fontFace: BODY_FONT, color: C.charcoal, bold: true, valign: "middle",
      });
      // Score bar
      addHorizBar(slide, MARGIN + 2.7, iy + 0.1, 5, 0.25, ind.score, colors[i % colors.length]);
      // Score
      slide.addText(`${ind.score}/100`, {
        x: MARGIN + 7.9, y: iy, w: 0.8, h: 0.45,
        fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true, valign: "middle",
      });
      // Details
      slide.addText(`${ind.prospectPool} prospects  |  ${ind.migrationRate}% migration  |  ${ind.customerBase} customers`, {
        x: MARGIN + 8.9, y: iy, w: 3.5, h: 0.45,
        fontSize: 8, fontFace: BODY_FONT, color: C.darkGray, valign: "middle",
      });
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: COMPETITIVE POSITIONING
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Competitive Positioning", "NTT DATA vs. Major SAP Competitors Across Service Areas");

    const matrix = capAnalysis.competitiveMatrix || [];
    addStyledTable(
      slide,
      ["Service Area", "Position", "NTT Score", "Advantage", "Strong Competitors", "Weak Competitors"],
      matrix.slice(0, 10).map((m: any) => [
        m.service,
        m.position,
        `${m.nttScore}/100`,
        `${m.advantageScore}/100`,
        (m.competitorsStrong || []).join(", ") || "-",
        (m.competitorsWeak || []).join(", ") || "-",
      ]),
      MARGIN, 1.25, [2.8, 1.2, 1.0, 1.0, 3.0, 3.0]
    );

    // Competitor cards
    slide.addText("KEY COMPETITORS", {
      x: MARGIN, y: 4.8, w: 4, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
    });

    const competitors = capAnalysis.competitors || [];
    competitors.slice(0, 4).forEach((comp: any, i: number) => {
      const compW = 2.9;
      const cx = MARGIN + i * (compW + 0.15);
      slide.addShape("rect" as any, {
        x: cx, y: 5.15, w: compW, h: 1.5,
        fill: { color: C.offWhite }, rectRadius: 0.06,
      });
      slide.addShape("rect" as any, { x: cx, y: 5.15, w: compW, h: 0.04, fill: { color: [C.blue, C.red, C.teal, C.purple][i] }, rectRadius: 0.02 });
      slide.addText(comp.name, { x: cx + 0.15, y: 5.25, w: compW - 0.3, h: 0.25, fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true });
      slide.addText(comp.sapTier || "", { x: cx + 0.15, y: 5.5, w: compW - 0.3, h: 0.18, fontSize: 7, fontFace: BODY_FONT, color: C.darkGray });
      slide.addText(comp.marketShare || "", { x: cx + 0.15, y: 5.7, w: compW - 0.3, h: 0.18, fontSize: 7, fontFace: BODY_FONT, color: C.charcoal });
      slide.addText(`Strengths: ${(comp.strengths || []).slice(0, 2).join(", ")}`, { x: cx + 0.15, y: 5.95, w: compW - 0.3, h: 0.35, fontSize: 7, fontFace: BODY_FONT, color: C.darkGray, lineSpacingMultiple: 1.2 });
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: AI & DATA PLATFORM
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "AI & Data Platform Readiness", "SAP Joule, Microsoft Fabric & AI Capabilities Across APAC");

    const aiPlats = capAnalysis.aiPlatforms || [];
    addStyledTable(
      slide,
      ["Platform", "Category", "Maturity", "NTT Capability", "Differentiator"],
      aiPlats.slice(0, 6).map((p: any) => [
        p.name, p.category, p.maturity,
        (p.nttCapability || "-").substring(0, 65),
        (p.nttDifferentiator || "-").substring(0, 65),
      ]),
      MARGIN, 1.25, [2.2, 1.4, 1.2, 3.6, 3.6]
    );

    // Country AI readiness
    const aiCountry = capAnalysis.aiCountryReadiness || [];
    if (aiCountry.length > 0) {
      slide.addText("COUNTRY AI READINESS", {
        x: MARGIN, y: 3.8, w: 6, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      aiCountry.slice(0, 4).forEach((c: any, i: number) => {
        const cw = 2.9;
        const cx = MARGIN + i * (cw + 0.15);
        addMetricCard(slide, cx, 4.2, cw, 1.0, c.country, `${c.score}/100 AI Score`, [C.blue, C.teal, C.accent, C.lightBlue][i], `${c.enterpriseAIAdoptionPct}% Enterprise AI  |  ${c.prospectCount} prospects`);
      });
    }

    // NTT Differentiators
    const diff = capAnalysis.nttDifferentiators;
    if (diff) {
      slide.addShape("rect" as any, {
        x: MARGIN, y: 5.5, w: CONTENT_W, h: 0.8,
        fill: { color: C.offWhite }, rectRadius: 0.06,
      });
      slide.addText("NTT DATA AI DIFFERENTIATORS", {
        x: MARGIN + 0.2, y: 5.55, w: 4, h: 0.25,
        fontSize: 9, fontFace: BODY_FONT, color: C.blue, bold: true,
      });
      const diffItems = [
        diff.devTimeReduction && `Dev Time Reduction: ${diff.devTimeReduction}`,
        diff.costReduction && `Cost Reduction: ${diff.costReduction}`,
        diff.genaiDeployTime && `GenAI Deployment: ${diff.genaiDeployTime}`,
      ].filter(Boolean);
      diffItems.forEach((d: any, i: number) => {
        slide.addText(d, {
          x: MARGIN + 0.2 + i * 4.1, y: 5.85, w: 3.8, h: 0.25,
          fontSize: 9, fontFace: BODY_FONT, color: C.charcoal,
        });
      });
    }

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: STRATEGIC FOCUS AREAS
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Strategic Focus Areas", "Prioritized by: Competitive Advantage (40%) + Capability (30%) + Market Demand (30%)");

    const focus = capAnalysis.strategicFocus || [];
    addStyledTable(
      slide,
      ["#", "Focus Area", "Position", "Advantage", "Capability", "Demand", "Score", "Recommendation"],
      focus.map((f: any, i: number) => [
        String(i + 1), f.area, f.position,
        `${f.competitiveAdvantage}/100`, `${f.capabilityStrength}/100`,
        `${f.marketDemand}/100`, `${f.focusScore}/100`, f.recommendation,
      ]),
      MARGIN, 1.25, [0.5, 2.8, 1.1, 1.1, 1.1, 1.1, 1.0, 3.3]
    );

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: DEMAND RADAR
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "SAP Customer Demand Radar", "Demand Areas Ranked by Intensity — 2025-2027 Outlook");

    const alignment = execData.strategicAlignment || [];
    addStyledTable(
      slide,
      ["Demand Area", "Intensity", "NTT Capability", "Gap", "Alignment", "Growth", "Prospects", "Action"],
      alignment.map((a: any) => [
        a.area, `${a.demandIntensity}/100`, `${a.nttCapabilityScore}/100`,
        `${a.gap}`, a.alignment, `${a.marketGrowthPct}%`,
        String(a.matchingProspects), a.action,
      ]),
      MARGIN - 0.1, 1.25, [2.5, 1.0, 1.2, 0.7, 1.1, 0.9, 1.0, 3.7]
    );

    // SAP Ecosystem Trends
    const trends = marketData.sapEcosystemTrends || [];
    if (trends.length > 0) {
      slide.addText("SAP ECOSYSTEM TRENDS — APAC IMPACT", {
        x: MARGIN, y: 3.6, w: 6, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      addStyledTable(
        slide,
        ["Trend", "Impact", "Description"],
        trends.map((t: any) => [t.trend, t.impact, t.description]),
        MARGIN, 3.95, [2.8, 1.0, 8.3]
      );
    }

    addPageFooter(slide, pg);
  }


  // ═══════════════════════════════════════════════════════════════
  // SECTION 4 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 4, "Go-to-Market Strategy", "Account Tiering, Country Plays & AMS Upsell", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: ACCOUNT TIERING
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Account Tiering Strategy", `${gtmData.summary?.totalProspectAccounts || 294} SAP LE Prospects Segmented Into 3 Tiers`);

    const tiers = gtmData.tiers || [];
    const tierColors = [C.accent, C.blue, C.amber];
    const tierNames = ["Strategic", "Growth", "Nurture"];

    tiers.forEach((tier: any, i: number) => {
      const tw = 3.85;
      const tx = MARGIN + i * (tw + 0.25);
      const tc = tierColors[i] || C.blue;

      // Card
      slide.addShape("rect" as any, {
        x: tx, y: 1.25, w: tw, h: 4.6,
        fill: { color: C.white },
        shadow: { type: "outer", blur: 3, offset: 1, color: "00000015", opacity: 0.08 },
        rectRadius: 0.08,
      });
      // Top accent bar
      slide.addShape("rect" as any, { x: tx, y: 1.25, w: tw, h: 0.08, fill: { color: tc }, rectRadius: 0.04 });

      // Tier header
      slide.addText(`TIER ${i + 1}`, {
        x: tx + 0.2, y: 1.4, w: 1, h: 0.3,
        fontSize: 10, fontFace: BODY_FONT, color: tc, bold: true,
      });
      slide.addText(tier.tier || tierNames[i], {
        x: tx + 0.2, y: 1.65, w: tw - 0.4, h: 0.35,
        fontSize: 18, fontFace: TITLE_FONT, color: C.navy, bold: true,
      });
      slide.addText(`Score Range: ${tier.scoreRange || "N/A"}`, {
        x: tx + 0.2, y: 2.0, w: tw - 0.4, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: C.darkGray,
      });

      // Key metrics
      const metrics = [
        { l: "Accounts", v: String(tier.count || 0) },
        { l: "Avg Score", v: String(tier.avgScore || 0) },
        { l: "Existing", v: String(tier.existingCustomers || 0) },
        { l: "Net New", v: String(tier.netNew || 0) },
        { l: "Migration", v: String(tier.migrationTargets || 0) },
        { l: "Y1 Pipeline", v: `$${tier.y1PipelineM || 0}M` },
      ];
      metrics.forEach((m, mi) => {
        const col = mi % 2;
        const row = Math.floor(mi / 2);
        const mx = tx + 0.2 + col * (tw / 2 - 0.1);
        const my = 2.35 + row * 0.4;
        slide.addText(m.l, { x: mx, y: my, w: tw / 2 - 0.3, h: 0.15, fontSize: 7, fontFace: BODY_FONT, color: C.darkGray });
        slide.addText(m.v, { x: mx, y: my + 0.14, w: tw / 2 - 0.3, h: 0.22, fontSize: 13, fontFace: TITLE_FONT, color: C.navy, bold: true });
      });

      // Deal info
      slide.addShape("rect" as any, { x: tx + 0.15, y: 3.6, w: tw - 0.3, h: 0.01, fill: { color: C.border } });
      slide.addText(`Deal Size: ${tier.dealSizeRange || "N/A"}  |  Cycle: ${tier.cycleMonths || "N/A"} months`, {
        x: tx + 0.2, y: 3.7, w: tw - 0.4, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: C.charcoal,
      });

      // Top industries
      slide.addText("TOP INDUSTRIES", {
        x: tx + 0.2, y: 4.0, w: tw - 0.4, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: tc, bold: true,
      });
      (tier.topIndustries || []).slice(0, 4).forEach((ind: any, ii: number) => {
        slide.addText(`${ind.name} (${ind.count})`, {
          x: tx + 0.35, y: 4.22 + ii * 0.2, w: tw - 0.6, h: 0.18,
          fontSize: 8, fontFace: BODY_FONT, color: C.charcoal,
        });
      });

      // Country breakdown
      slide.addText("BY COUNTRY", {
        x: tx + 0.2, y: 5.05, w: tw - 0.4, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: tc, bold: true,
      });
      (tier.countryBreakdown || []).forEach((cb: any, ci: number) => {
        slide.addText(`${cb.country}: ${cb.count}`, {
          x: tx + 0.35, y: 5.27 + ci * 0.17, w: tw - 0.6, h: 0.15,
          fontSize: 8, fontFace: BODY_FONT, color: C.charcoal,
        });
      });
    });

    // Bottom summary
    const summary = gtmData.summary || {};
    slide.addShape("rect" as any, {
      x: MARGIN, y: 6.05, w: CONTENT_W, h: 0.55,
      fill: { color: C.offWhite }, rectRadius: 0.06,
    });
    slide.addText(
      `Total Pipeline: Prospect $${summary.prospectPipelineM || 0}M + AMS $${summary.amsPipelineM || 0}M = $${summary.totalPipelineM || 0}M   |   ` +
      `Expected Y1 Revenue: $${summary.expectedRevenueY1M || 0}M   |   Blended Win Rate: ${summary.blendedWinRatePct || 0}%`,
      {
        x: MARGIN + 0.3, y: 6.1, w: CONTENT_W - 0.6, h: 0.4,
        fontSize: 10, fontFace: BODY_FONT, color: C.navy, valign: "middle",
      }
    );

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: AMS UPSELL
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    const ams = gtmData.amsUpsell || {};
    addContentHeader(slide, "AMS Upsell Opportunity", "Existing Managed Services Customers — Cross-Sell & Cloud Migration");

    // Top metrics
    const amsMetrics = [
      { label: "AMS Accounts", value: String(ams.totalAccounts || 0), color: C.blue, sub: `${ams.notOnCloud || 0} not on cloud` },
      { label: "Upsell Pipeline", value: `$${ams.pipelineM || 0}M`, color: C.teal, sub: `$${ams.avgDealSizeK || 0}K avg deal` },
      { label: "Expected Revenue", value: `$${ams.expectedRevenueM || 0}M`, color: C.accent, sub: `${ams.winRatePct || 0}% win rate` },
      { label: "Matched SAP IB", value: String(ams.matchedSapIB || 0), color: C.lightBlue, sub: "Cross-referenced" },
    ];
    amsMetrics.forEach((m, i) => {
      addMetricCard(slide, MARGIN + i * 3.05, 1.25, 2.85, 1.0, m.label, m.value, m.color, m.sub);
    });

    // Top targets table
    slide.addText("TOP AMS UPSELL TARGETS", {
      x: MARGIN, y: 2.5, w: 6, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
    });
    const targets = ams.topTargets || [];
    addStyledTable(
      slide,
      ["Account", "Country", "Contract Value", "On Cloud", "Category"],
      targets.slice(0, 8).map((t: any) => [
        t.name, t.country, `€${t.contractValueK}K`, t.moveToCloud, t.category,
      ]),
      MARGIN, 2.85, [4.0, 1.8, 1.5, 1.2, 1.8]
    );

    // Country breakdown
    slide.addText("AMS BY COUNTRY", {
      x: MARGIN, y: 5.7, w: 4, h: 0.3,
      fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
    });
    const countryBd = ams.countryBreakdown || [];
    countryBd.forEach((c: any, i: number) => {
      addMetricCard(slide, MARGIN + i * 3.05, 6.0, 2.85, 0.8, c.country, String(c.count), [C.blue, C.teal, C.accent, C.lightBlue][i], `${c.notOnCloud} not on cloud`);
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDES: COUNTRY GTM PLAYS
  // ═══════════════════════════════════════════════════════════════
  {
    const plays = gtmData.countryPlays || [];
    for (const play of plays.slice(0, 4)) {
      pg++;
      const slide = pptx.addSlide();
      addContentHeader(slide, `GTM Play: ${play.country}`, `${play.playName} — Lead Offering: ${play.leadOffering}`);

      // KPI cards
      const playMetrics = [
        { label: "Total Accounts", value: String(play.totalAccounts), color: C.blue, sub: `T1: ${play.tier1Count}  |  T2: ${play.tier2Count}` },
        { label: "Pipeline", value: `$${play.pipelineM}M`, color: C.teal, sub: `Revenue: $${play.expectedRevenueM}M` },
        { label: "Migration Targets", value: String(play.migrationTargets), color: C.accent, sub: `Existing: ${play.existingCustomers}` },
        { label: "AMS Accounts", value: String(play.amsAccounts), color: C.lightBlue },
      ];
      playMetrics.forEach((m, i) => {
        addMetricCard(slide, MARGIN + i * 3.05, 1.25, 2.85, 0.9, m.label, m.value, m.color, m.sub);
      });

      // Quarterly targets
      slide.addText("QUARTERLY PIPELINE TARGETS", {
        x: MARGIN, y: 2.35, w: 6, h: 0.3,
        fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      const qt = play.quarterlyTargets || {};
      ["q1", "q2", "q3", "q4"].forEach((q, i) => {
        const qx = MARGIN + i * 3.05;
        slide.addShape("rect" as any, {
          x: qx, y: 2.65, w: 2.85, h: 0.45,
          fill: { color: C.offWhite }, rectRadius: 0.04,
        });
        slide.addText(q.toUpperCase(), {
          x: qx + 0.1, y: 2.68, w: 0.5, h: 0.4,
          fontSize: 9, fontFace: BODY_FONT, color: C.darkGray, bold: true, valign: "middle",
        });
        slide.addText(`$${qt[q] || 0}M`, {
          x: qx + 0.6, y: 2.68, w: 2, h: 0.4,
          fontSize: 14, fontFace: TITLE_FONT, color: C.navy, bold: true, valign: "middle",
        });
      });

      // Attack plans
      const attacks = play.attackPlans || [];
      if (attacks.length > 0) {
        slide.addText("ATTACK PLANS BY DEMAND AREA", {
          x: MARGIN, y: 3.3, w: 6, h: 0.3,
          fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true,
        });
        addStyledTable(
          slide,
          ["Demand Area", "Intensity", "Urgency", "T1", "T2", "Pipeline", "Tier 1 Tactic"],
          attacks.slice(0, 5).map((a: any) => [
            a.demandArea, `${a.demandIntensity}/100`, a.urgency,
            String(a.tier1Targets), String(a.tier2Targets),
            `$${a.estimatedPipelineM}M`,
            (a.tier1Tactic || "-").substring(0, 75),
          ]),
          MARGIN, 3.65, [2.2, 0.9, 0.8, 0.5, 0.5, 1.0, 6.2]
        );
      }

      // Priority targets
      const topTargets = play.topTargets || [];
      if (topTargets.length > 0) {
        slide.addText("PRIORITY TARGETS", {
          x: MARGIN, y: 5.8, w: 4, h: 0.25,
          fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true,
        });
        addStyledTable(
          slide,
          ["Account", "Industry", "Score"],
          topTargets.slice(0, 5).map((t: any) => [t.name, t.industry, String(t.score)]),
          MARGIN, 6.05, [5, 4, 1.5]
        );
      }

      addPageFooter(slide, pg);
    }
  }


  // ═══════════════════════════════════════════════════════════════
  // SECTION 5 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 5, "Win/Loss Analysis", "Loss Patterns, Recovery Targets & GTM Implications", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: WIN/LOSS ANALYSIS
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    const wl = gtmData.winLossAnalysis;
    addContentHeader(slide, "Win/Loss Analysis", "Analysis of Lost Deals — Patterns, Categories & Recovery Targets");

    if (wl) {
      // KPI cards
      addMetricCard(slide, MARGIN, 1.25, 2.85, 1.0, "Deals Analyzed", String(wl.totalLosses || 0), C.blue);
      addMetricCard(slide, MARGIN + 3.05, 1.25, 2.85, 1.0, "TCV Lost", `$${wl.totalTCVM || 0}M`, C.red);
      addMetricCard(slide, MARGIN + 6.1, 1.25, 2.85, 1.0, "Predictable Losses", `${wl.predictability?.predictablePct || 0}%`, C.amber, "Could have been prevented");
      addMetricCard(slide, MARGIN + 9.15, 1.25, 2.85, 1.0, "Recovery Targets", String((wl.postLossTargets || []).length), C.accent);

      // Two-column layout
      // Left: Loss categories
      slide.addText("WHY WE LOSE", {
        x: MARGIN, y: 2.5, w: 5, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      const cats = wl.lossCategories || [];
      addStyledTable(
        slide,
        ["Category", "Count", "% of Losses", "Avg TCV"],
        cats.map((c: any) => [c.category, String(c.count), `${c.pct}%`, `$${Math.round(c.avgTCVK || 0)}K`]),
        MARGIN, 2.85, [2.5, 0.8, 1.1, 1.1]
      );

      // Right: Losses by country
      slide.addText("LOSSES BY COUNTRY", {
        x: MARGIN + 6.2, y: 2.5, w: 5, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      const countryLosses = wl.countryLosses || [];
      addStyledTable(
        slide,
        ["Country", "Deals", "TCV $M"],
        countryLosses.map((c: any) => [c.country, String(c.count), `$${c.tcvM}M`]),
        MARGIN + 6.2, 2.85, [2.5, 1.0, 1.5]
      );

      // Service line losses
      const lobLosses = wl.lobLosses || [];
      if (lobLosses.length > 0) {
        slide.addText("SERVICE LINE LOSSES", {
          x: MARGIN + 6.2, y: 4.0, w: 5, h: 0.25,
          fontSize: 10, fontFace: BODY_FONT, color: C.navy, bold: true,
        });
        addStyledTable(
          slide,
          ["Service Line", "Count", "%"],
          lobLosses.map((l: any) => [l.lob, String(l.count), `${l.pct}%`]),
          MARGIN + 6.2, 4.3, [2.5, 1.0, 1.0]
        );
      }

      // GTM implications
      const implications = wl.gtmImplications || [];
      if (implications.length > 0) {
        slide.addText("GTM IMPLICATIONS", {
          x: MARGIN, y: 4.5, w: 5, h: 0.25,
          fontSize: 10, fontFace: BODY_FONT, color: C.amber, bold: true,
        });
        implications.forEach((imp: string, i: number) => {
          slide.addShape("rect" as any, {
            x: MARGIN + 0.05, y: 4.82 + i * 0.28, w: 0.06, h: 0.06,
            fill: { color: C.amber },
          });
          slide.addText(imp, {
            x: MARGIN + 0.25, y: 4.77 + i * 0.28, w: 5.5, h: 0.25,
            fontSize: 8, fontFace: BODY_FONT, color: C.charcoal,
          });
        });
      }

      // Post-loss recovery
      const postLoss = wl.postLossTargets || [];
      if (postLoss.length > 0) {
        slide.addText("POST-LOSS RECOVERY TARGETS", {
          x: MARGIN, y: 5.8, w: 6, h: 0.25,
          fontSize: 10, fontFace: BODY_FONT, color: C.accent, bold: true,
        });
        addStyledTable(
          slide,
          ["Account", "Country", "Lost Service", "Recovery Opportunity"],
          postLoss.slice(0, 4).map((p: any) => [
            p.accountName, p.country, p.lostService || "-",
            (p.postLossOpportunity || "-").substring(0, 65),
          ]),
          MARGIN, 6.1, [3.0, 1.3, 1.5, 6.3]
        );
      }
    } else {
      slide.addText("Win/Loss data not available for this period.", {
        x: MARGIN, y: 3, w: CONTENT_W, h: 1,
        fontSize: 16, fontFace: BODY_FONT, color: C.darkGray, align: "center", valign: "middle",
      });
    }

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SECTION 6 DIVIDER
  // ═══════════════════════════════════════════════════════════════
  pg++;
  addSectionDivider(pptx, 6, "Financial Plan & ROI", "Investment Case, 3-Year Roadmap & Return Analysis", pg);

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: SALES EFFORT MODEL
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "Sales Effort & Team Composition", "Required Investment for Y1 GTM Execution");

    const roles = gtmData.salesEffort?.roles || [];
    addStyledTable(
      slide,
      ["Role", "Headcount", "Avg Cost", "Total Cost", "Rationale"],
      roles.map((r: any) => [
        r.role, String(r.count), `$${r.avgCostK}K`, `$${r.totalCostK}K`,
        (r.rationale || "-").substring(0, 75),
      ]),
      MARGIN, 1.25, [2.5, 1.0, 1.2, 1.2, 6.2]
    );

    const totalHC = roles.reduce((s: number, r: any) => s + (r.count || 0), 0);
    const totalCost = roles.reduce((s: number, r: any) => s + (r.totalCostK || 0), 0);

    slide.addShape("rect" as any, {
      x: MARGIN, y: 3.8, w: CONTENT_W, h: 0.5,
      fill: { color: C.blue }, rectRadius: 0.06,
    });
    slide.addText(`Total: ${totalHC} Headcount   |   $${totalCost}K Annual Investment`, {
      x: MARGIN + 0.3, y: 3.82, w: CONTENT_W - 0.6, h: 0.45,
      fontSize: 13, fontFace: BODY_FONT, color: C.white, bold: true, valign: "middle",
    });

    // Outreach playbook
    const playbook = gtmData.outreachPlaybook;
    if (playbook) {
      slide.addText("CUSTOMER OUTREACH PLAYBOOK", {
        x: MARGIN, y: 4.55, w: 6, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.navy, bold: true,
      });
      const expandSteps = playbook.expand || [];
      const acquireSteps = playbook.acquire || [];
      const allSteps = [...expandSteps.slice(0, 4), ...acquireSteps.slice(0, 4)];
      if (allSteps.length > 0) {
        addStyledTable(
          slide,
          ["Step", "Week", "Channel", "Action", "Owner"],
          allSteps.map((s: any) => [
            s.step || s.name || "-", s.week || "-", s.channel || "-",
            (s.action || "-").substring(0, 65), s.owner || "-",
          ]),
          MARGIN, 4.9, [1.8, 0.8, 1.4, 5.6, 2.5]
        );
      }
    }

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: 3-YEAR ROADMAP
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    addContentHeader(slide, "3-Year Pipeline Roadmap", "FY26–FY28 Strategic Evolution & Growth Trajectory");

    const annual = gtmData.annualSummary || [];
    const yearColors = [C.blue, C.teal, C.accent];

    annual.forEach((yr: any, i: number) => {
      const yw = 3.85;
      const yx = MARGIN + i * (yw + 0.25);
      const yc = yearColors[i];

      // Card
      slide.addShape("rect" as any, {
        x: yx, y: 1.25, w: yw, h: 5.2,
        fill: { color: C.white },
        shadow: { type: "outer", blur: 3, offset: 1, color: "00000015", opacity: 0.08 },
        rectRadius: 0.08,
      });
      // Top accent
      slide.addShape("rect" as any, { x: yx, y: 1.25, w: yw, h: 0.08, fill: { color: yc }, rectRadius: 0.04 });

      // Year header
      slide.addText(yr.year || `FY${26 + i}`, {
        x: yx + 0.2, y: 1.4, w: yw - 0.4, h: 0.4,
        fontSize: 22, fontFace: TITLE_FONT, color: C.navy, bold: true,
      });
      slide.addText(yr.theme || "", {
        x: yx + 0.2, y: 1.8, w: yw - 0.4, h: 0.25,
        fontSize: 11, fontFace: BODY_FONT, color: yc, italic: true, bold: true,
      });
      slide.addText(yr.period || "", {
        x: yx + 0.2, y: 2.05, w: yw - 0.4, h: 0.2,
        fontSize: 8, fontFace: BODY_FONT, color: C.darkGray,
      });

      // Metrics
      slide.addShape("rect" as any, { x: yx + 0.15, y: 2.35, w: yw - 0.3, h: 0.01, fill: { color: C.border } });

      const metrics = [
        { l: "Pipeline", v: `$${yr.pipelineM}M`, bold: true },
        { l: "Revenue", v: `$${yr.revenueM}M`, bold: true },
        { l: "Win Rate", v: `${yr.winRatePct}%`, bold: false },
        { l: "Headcount", v: String(yr.headcount), bold: false },
        { l: "Investment", v: `$${yr.investmentK}K`, bold: false },
        { l: "Market Capture", v: `${yr.marketCapturePct}%`, bold: false },
        { l: "T1 Penetration", v: `${yr.t1PenetrationPct}%`, bold: false },
        { l: "Growth", v: (yr.pipelineGrowth || "-").substring(0, 30), bold: false },
      ];

      metrics.forEach((m, mi) => {
        const my = 2.5 + mi * 0.48;
        slide.addText(m.l, {
          x: yx + 0.25, y: my, w: yw / 2 - 0.2, h: 0.2,
          fontSize: 9, fontFace: BODY_FONT, color: C.darkGray,
        });
        slide.addText(m.v, {
          x: yx + yw / 2 + 0.1, y: my, w: yw / 2 - 0.3, h: 0.2,
          fontSize: m.bold ? 13 : 10, fontFace: m.bold ? TITLE_FONT : BODY_FONT,
          color: m.bold ? yc : C.navy, bold: m.bold, align: "right",
        });
        // Subtle separator
        if (mi < metrics.length - 1) {
          slide.addShape("rect" as any, { x: yx + 0.25, y: my + 0.3, w: yw - 0.5, h: 0.003, fill: { color: C.border } });
        }
      });
    });

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: ROI SUMMARY
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    const roi = gtmData.roi || {};
    addContentHeader(slide, "Investment vs. Return (ROI)", "Financial Summary — Year 1 & 3-Year Cumulative");

    if (roi.totalInvestmentK) {
      // Y1 metrics
      slide.addText("YEAR 1", {
        x: MARGIN, y: 1.2, w: 2, h: 0.3,
        fontSize: 12, fontFace: BODY_FONT, color: C.blue, bold: true,
      });
      addMetricCard(slide, MARGIN, 1.55, 2.85, 1.0, "Investment", `$${roi.totalInvestmentK}K`, C.blue, `${gtmData.summary?.totalHeadcount || 53} headcount`);
      addMetricCard(slide, MARGIN + 3.05, 1.55, 2.85, 1.0, "Pipeline", `$${roi.totalPipelineM}M`, C.teal, `${roi.pipelineToInvestmentRatio}x ratio`);
      addMetricCard(slide, MARGIN + 6.1, 1.55, 2.85, 1.0, "Revenue", `$${roi.expectedRevenueY1M}M`, C.accent, `$${roi.revenuePerHeadK}K per head`);
      addMetricCard(slide, MARGIN + 9.15, 1.55, 2.85, 1.0, "ROI", `${roi.roiPct}%`, C.accent, `${roi.marketCaptureTargetPct}% market capture`);

      // 3-Year metrics
      const threeYear = roi.threeYear || {};
      slide.addText("3-YEAR CUMULATIVE", {
        x: MARGIN, y: 2.8, w: 3, h: 0.3,
        fontSize: 12, fontFace: BODY_FONT, color: C.teal, bold: true,
      });
      addMetricCard(slide, MARGIN, 3.15, 2.85, 1.0, "3Y Investment", `$${threeYear.totalInvestmentK || 28084}K`, C.blue);
      addMetricCard(slide, MARGIN + 3.05, 3.15, 2.85, 1.0, "3Y Pipeline", `$${threeYear.totalPipelineM || gtmData.summary?.threeYearPipelineM}M`, C.teal, `${threeYear.pipelineToInvestmentRatio || "-"}x ratio`);
      addMetricCard(slide, MARGIN + 6.1, 3.15, 2.85, 1.0, "3Y Revenue", `$${threeYear.totalRevenueM || gtmData.summary?.threeYearRevenueM}M`, C.accent);
      addMetricCard(slide, MARGIN + 9.15, 3.15, 2.85, 1.0, "3Y ROI", `${threeYear.roiPct || execData.gtmSummary?.roi3YPct}%`, C.accent);

      // Formula box
      slide.addShape("rect" as any, {
        x: MARGIN, y: 4.4, w: CONTENT_W, h: 0.4,
        fill: { color: C.offWhite }, rectRadius: 0.04,
      });
      slide.addText("ROI = ((Revenue - Investment) / Investment) x 100", {
        x: MARGIN + 0.2, y: 4.42, w: CONTENT_W - 0.4, h: 0.35,
        fontSize: 10, fontFace: BODY_FONT, color: C.darkGray, valign: "middle",
      });

      // Key takeaways
      slide.addText("KEY TAKEAWAYS", {
        x: MARGIN, y: 5.05, w: 4, h: 0.3,
        fontSize: 12, fontFace: BODY_FONT, color: C.navy, bold: true,
      });

      const takeaways = [
        `$${roi.totalInvestmentK}K Y1 investment generates $${roi.expectedRevenueY1M}M revenue — ${roi.roiPct}% ROI`,
        `Pipeline-to-investment ratio of ${roi.pipelineToInvestmentRatio}x demonstrates strong capital efficiency`,
        `3-year cumulative revenue of $${gtmData.summary?.threeYearRevenueM}M from $${gtmData.summary?.threeYearPipelineM}M pipeline`,
        `Market capture grows from ${roi.marketCaptureTargetPct}% to ${(gtmData.annualSummary || [])[2]?.marketCapturePct || 38.5}% by FY28`,
      ];
      takeaways.forEach((t, i) => {
        slide.addShape("rect" as any, {
          x: MARGIN + 0.1, y: 5.45 + i * 0.35, w: 0.08, h: 0.08,
          fill: { color: C.accent },
        });
        slide.addText(t, {
          x: MARGIN + 0.35, y: 5.4 + i * 0.35, w: CONTENT_W - 0.5, h: 0.28,
          fontSize: 10, fontFace: BODY_FONT, color: C.charcoal,
        });
      });
    }

    addPageFooter(slide, pg);
  }

  // ═══════════════════════════════════════════════════════════════
  // SLIDE: CLOSING / THANK YOU
  // ═══════════════════════════════════════════════════════════════
  {
    pg++;
    const slide = pptx.addSlide();
    slide.background = { fill: C.navy };
    slide.addShape("rect" as any, { x: 0, y: 0, w: SLIDE_W, h: 0.08, fill: { color: C.accent } });
    slide.addShape("rect" as any, { x: 0, y: SLIDE_H - 0.8, w: SLIDE_W, h: 0.8, fill: { color: C.blue } });

    slide.addText("Thank You", {
      x: MARGIN, y: 2.2, w: 10, h: 1,
      fontSize: 44, fontFace: TITLE_FONT, color: C.white, bold: true,
    });

    slide.addShape("rect" as any, { x: MARGIN, y: 3.3, w: 2, h: 0.05, fill: { color: C.accent } });

    slide.addText("NTT DATA Business Solutions", {
      x: MARGIN, y: 3.6, w: 10, h: 0.4,
      fontSize: 16, fontFace: BODY_FONT, color: C.white, bold: true,
    });
    slide.addText("SAP APAC Large Enterprise — Market Analysis & GTM Strategy FY26–FY28", {
      x: MARGIN, y: 4.0, w: 10, h: 0.35,
      fontSize: 12, fontFace: BODY_FONT, color: C.skyBlue,
    });

    const mo = execData.marketOpportunity || {};
    const gtm = execData.gtmSummary || {};
    slide.addText(
      `${mo.filteredProspects || 294} Prospects  |  $${mo.influenceableMarketM || 447.9}M Market  |  ` +
      `$${gtm.threeYearPipelineM || 1095.7}M 3Y Pipeline  |  $${gtm.threeYearRevenueM || 425.3}M 3Y Revenue`,
      {
        x: MARGIN, y: 4.5, w: 10, h: 0.3,
        fontSize: 11, fontFace: BODY_FONT, color: C.skyBlue,
      }
    );

    slide.addText("Confidential — For Internal Use Only", {
      x: MARGIN, y: SLIDE_H - 0.6, w: 5, h: 0.3,
      fontSize: 9, fontFace: BODY_FONT, color: C.skyBlue,
    });
  }

  const buffer = await pptx.write({ outputType: "nodebuffer" });
  return buffer as Buffer;
}
