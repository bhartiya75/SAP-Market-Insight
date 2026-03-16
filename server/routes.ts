import type { Express } from "express";
import { createServer, type Server } from "http";
import { parseAllProspects, parseNTTCustomers, parseAMSCustomers, parseWinLossData, generateAnalytics } from "./data/parseExcel";
import type { ProspectRecord, CustomerRecord, AMSCustomerRecord, WinLossRecord } from "./data/parseExcel";
import OpenAI from "openai";
import { generatePptx } from "./generatePpt";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;
const insightsCache = new Map<string, any>();

let cachedProspects: ReturnType<typeof parseAllProspects> | null = null;
let cachedCustomers: ReturnType<typeof parseNTTCustomers> | null = null;
let cachedAMS: ReturnType<typeof parseAMSCustomers> | null = null;
let cachedWinLoss: WinLossRecord[] | null = null;

function getProspects() {
  if (!cachedProspects) cachedProspects = parseAllProspects();
  return cachedProspects;
}

function getCustomers() {
  if (!cachedCustomers) cachedCustomers = parseNTTCustomers();
  return cachedCustomers;
}

function getAMSCustomers() {
  if (!cachedAMS) cachedAMS = parseAMSCustomers();
  return cachedAMS;
}

function getWinLossData() {
  if (!cachedWinLoss) cachedWinLoss = parseWinLossData();
  return cachedWinLoss;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/dashboard/summary", (_req, res) => {
    try {
      const prospects = getProspects();
      const customers = getCustomers();
      const ams = getAMSCustomers();
      const analytics = generateAnalytics(prospects, customers, ams);
      res.json(analytics);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/prospects", (req, res) => {
    try {
      let prospects = getProspects();
      const { country, industry, migrationTarget, nttCustomer, search } = req.query;

      if (country && country !== "all") {
        prospects = prospects.filter(p => p.country === country);
      }
      if (industry && industry !== "all") {
        prospects = prospects.filter(p => p.industry === industry || p.broaderIndustry === industry);
      }
      if (migrationTarget && migrationTarget !== "all") {
        prospects = prospects.filter(p => p.migrationTarget === migrationTarget);
      }
      if (nttCustomer && nttCustomer !== "all") {
        prospects = prospects.filter(p => p.nttCustomer === nttCustomer);
      }
      if (search) {
        const s = (search as string).toLowerCase();
        prospects = prospects.filter(p =>
          p.accountName.toLowerCase().includes(s) ||
          p.industry.toLowerCase().includes(s) ||
          p.parentCompany.toLowerCase().includes(s)
        );
      }
      res.json({
        total: prospects.length,
        data: prospects,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/customers", (req, res) => {
    try {
      let customers = getCustomers();
      const { industry, search, tshirtSize, showAll } = req.query;

      const excludeKeywords = ["ntt ", "ntt data", "ntt australia", "ntt singapore", "ntt (", "pt ntt", "sap australia", "sap asia"];
      customers = customers.filter(c => {
        const n = c.groupName.toLowerCase();
        return !excludeKeywords.some(kw => n.includes(kw));
      });

      if (showAll !== "true") {
        const xlSizes = ["07: XL", "08: XXL", "09: XXXL"];
        customers = customers.filter(c => xlSizes.some(s => c.tshirtSize.includes(s)));
      }

      if (industry && industry !== "all") {
        customers = customers.filter(c => c.industryGroup === industry || c.industry === industry);
      }
      if (tshirtSize && tshirtSize !== "all") {
        customers = customers.filter(c => c.tshirtSize.includes(tshirtSize as string));
      }
      if (search) {
        const s = (search as string).toLowerCase();
        customers = customers.filter(c =>
          c.groupName.toLowerCase().includes(s) ||
          c.industry.toLowerCase().includes(s)
        );
      }

      customers.sort((a, b) => (b.revenue || 0) - (a.revenue || 0));

      const allCustomers = getCustomers();
      const auCities = ["sydney", "melbourne", "brisbane", "perth", "adelaide", "canberra", "hobart", "darwin", "gold coast", "newcastle", "wollongong", "geelong", "cairns", "townsville", "toowoomba", "ballarat", "bendigo", "mackay", "rockhampton", "launceston", "bunbury", "gladstone", "docklands", "bella vista", "north ryde", "chatswood", "parramatta", "mascot", "southbank", "east melbourne", "port melbourne", "south melbourne", "richmond", "hawthorn", "st leonards", "macquarie park", "brisbane city"];
      const lowerLE = allCustomers.filter(c => {
        const n = c.groupName.toLowerCase();
        if (excludeKeywords.some(kw => n.includes(kw))) return false;
        if (!c.tshirtSize.includes("06: L")) return false;
        const city = (c.city || "").toLowerCase();
        const nameHasAu = n.includes("australia") || n.includes("pty ltd");
        return auCities.some(ac => city.includes(ac)) || nameHasAu;
      }).sort((a, b) => (b.revenue || 0) - (a.revenue || 0));

      res.json({
        total: customers.length,
        data: customers,
        lowerLE: lowerLE,
        lowerLETotal: lowerLE.length,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/ams-customers", (req, res) => {
    try {
      let ams = getAMSCustomers();
      const { country, customerSegment, moveAccount, pipelineSAPCRM, category, search } = req.query;

      const excludeAmsKeywords = ["ntt ", "ntt data", "ntt australia", "ntt singapore", "ntt (", "pt ntt", "sap australia", "sap asia", "sap se", "sap application management"];
      ams = ams.filter(a => {
        const n = a.nttCustomerName.toLowerCase();
        return !excludeAmsKeywords.some(kw => n.includes(kw));
      });

      if (country && country !== "all") {
        ams = ams.filter(a => a.country === country);
      }
      if (customerSegment && customerSegment !== "all") {
        ams = ams.filter(a => a.customerSegment === customerSegment);
      }
      if (moveAccount && moveAccount !== "all") {
        ams = ams.filter(a => a.moveAccount === moveAccount);
      }
      if (pipelineSAPCRM && pipelineSAPCRM !== "all") {
        ams = ams.filter(a => a.pipelineSAPCRM === pipelineSAPCRM);
      }
      if (category && category !== "all") {
        ams = ams.filter(a => a.category === category);
      }
      if (search) {
        const s = (search as string).toLowerCase();
        ams = ams.filter(a =>
          a.nttCustomerName.toLowerCase().includes(s) ||
          a.sapCustomerName.toLowerCase().includes(s)
        );
      }

      const totalContractValue = ams.reduce((s, a) => s + a.amsContractValue, 0);

      res.json({
        total: ams.length,
        totalContractValue,
        data: ams,
        summary: {
          matched: ams.filter(a => a.category === "Matched").length,
          unique: ams.filter(a => a.category === "NTT Unique").length,
          movedToCloud: ams.filter(a => a.moveToCloud === "Yes").length,
          notMovedToCloud: ams.filter(a => a.moveToCloud === "No").length,
          withPipeline: ams.filter(a => a.pipelineSAPCRM === "Yes").length,
          noPipeline: ams.filter(a => a.pipelineSAPCRM === "No").length,
          enterprise: ams.filter(a => a.customerSegment === "Enterprise").length,
          corporate: ams.filter(a => a.customerSegment === "Corporate").length,
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/customers/insights", async (req, res) => {
    try {
      const { companyName, industry, country, revenue, employees, context, segment, contractValue, cloudStatus } = req.body;
      if (!companyName) return res.status(400).json({ error: "companyName required" });

      const cacheKey = `${companyName}::${context || "customer"}`;
      if (insightsCache.has(cacheKey)) {
        return res.json(insightsCache.get(cacheKey));
      }

      const revenueStr = revenue ? (revenue >= 1e9 ? `$${(revenue/1e9).toFixed(1)}B` : revenue >= 1e6 ? `$${(revenue/1e6).toFixed(0)}M` : `$${(revenue/1e3).toFixed(0)}K`) : "unknown";
      const contextInfo = context === "ams"
        ? `This is an existing NTT DATA AMS (Application Management Services) customer. ${segment ? `Segment: ${segment}.` : ""} ${contractValue ? `AMS contract value: €${contractValue.toLocaleString()}.` : ""} ${cloudStatus ? `Cloud migration status: ${cloudStatus}.` : ""} Country: ${country || "APAC"}.`
        : `This is an existing NTT DATA SAP customer. Industry: ${industry || "unknown"}. Revenue: ${revenueStr}. Employees: ${employees || "unknown"}. Location: ${country || "APAC"}.`;

      if (!openai) {
        return res.status(503).json({ error: "OpenAI API key not configured" });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_completion_tokens: 800,
        messages: [
          {
            role: "system",
            content: "You are an SAP consulting strategist at NTT DATA Business Solutions. Provide concise, actionable insights for re-engaging existing customers. Focus on SAP-specific opportunities. Return valid JSON only, no markdown."
          },
          {
            role: "user",
            content: `Analyze "${companyName}" for SAP re-engagement opportunities.
${contextInfo}

Return JSON with these fields:
- "sapLandscape": (string, 1-2 sentences) Likely current SAP landscape and challenges for a company of this profile
- "opportunities": (array of 3-4 strings) Specific SAP transformation opportunities (e.g., S/4HANA migration, RISE with SAP, BTP extensions, SuccessFactors, Analytics, Sustainability)
- "engagementApproach": (string, 1-2 sentences) Recommended NTT DATA approach to re-engage this customer
- "industryTrends": (string, 1-2 sentences) Key SAP-related industry trends relevant to this company`
          }
        ],
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0]?.message?.content || "{}";
      const insights = JSON.parse(content);
      insightsCache.set(cacheKey, insights);
      res.json(insights);
    } catch (e: any) {
      console.error("OpenAI insights error:", e.message);
      res.status(500).json({ error: "Failed to generate insights" });
    }
  });

  app.get("/api/capabilities/analysis", (_req, res) => {
    try {
      const prospects = getProspects();
      const customers = getCustomers();
      const ams = getAMSCustomers();

      const industryMap: Record<string, string[]> = {
        "S/4HANA Transformation": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Automotive", "Pharma / Lifesciences", "Pharma/Healthcare", "Tech/Telco/Media", "Public Sector", "Others", "Banking", "Electronics", "Manufacturing", "Logistics & Transportation", "Professional Services", "Energy & Utility"],
        "RISE with SAP / Cloud": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "Tech/Telco/Media", "BFSI", "Retail/Wholesale", "Retail / Wholesale", "Retail"],
        "Application Management Services": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining"],
        "SAP BTP & Integration": ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG"],
        "SuccessFactors / HCM": ["BFSI", "Public Sector", "Discrete Manufacturing", "Energy & Utilities", "CPG"],
        "Customer Experience / CX": ["Retail/Wholesale", "Retail / Wholesale", "Retail", "CPG", "BFSI", "Tech/Telco/Media"],
        "Data & Analytics": ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Mining"],
        "Digital Supply Chain": ["Discrete Manufacturing", "CPG", "Automotive", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Mining"],
        "Sustainability Solutions": ["Energy & Utilities", "Energy & Utility", "Mining", "Discrete Manufacturing", "CPG", "Public Sector"],
        "Microsoft Fabric & Data Platform": ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Retail/Wholesale", "Retail / Wholesale"],
      };

      const skillProfiles: Record<string, { score: number; note: string }> = {
        "S/4HANA Transformation": { score: 85, note: "Deep migration expertise, 14,400+ SAP consultants, large certified S/4HANA pool, offshore scale in India/PH/VN" },
        "Application Management Services": { score: 90, note: "Core AMS strength, dedicated India/PH/VN delivery centers, 10,000+ managed customers globally" },
        "RISE with SAP / Cloud": { score: 75, note: "1 of 8 RISE with SAP validated partners globally, growing cloud migration team, hyperscaler partnerships" },
        "Data & Analytics": { score: 60, note: "Growing analytics practice, BW/4HANA and SAC expertise, India-based analytics CoE" },
        "SAP BTP & Integration": { score: 50, note: "Emerging BTP developer pool, integration specialists, building Clean Core capability" },
        "SuccessFactors / HCM": { score: 55, note: "Established HCM practice, SF certified consultants, regional HR transformation experience" },
        "Customer Experience / CX": { score: 45, note: "Smaller CX team, SAP CX implementations, growing commerce capability" },
        "Digital Supply Chain": { score: 65, note: "IBP/Ariba specialists, supply chain CoE, manufacturing industry depth" },
        "Sustainability Solutions": { score: 35, note: "Nascent sustainability practice, SAP SCP awareness, ESG reporting emerging" },
        "Microsoft Fabric & Data Platform": { score: 55, note: "Growing Microsoft practice, Fabric/Power Platform skills, dual-vendor (SAP+MS) positioning" },
      };

      const serviceActions: Record<string, string[]> = {
        "S/4HANA Transformation": [
          "Leverage ECC 2027 deadline urgency — run migration assessment workshops in all 4 countries with quick-start packages",
          "Showcase RISE validation (1 of 8 globally) and offshore delivery cost advantage vs. Big 4 competitors",
          "Build industry-specific S/4HANA accelerators for Mining, Energy, and BFSI verticals using India CoE",
        ],
        "Application Management Services": [
          "Convert existing AMS base to transformation deals — activate 'AMS-to-Transform' play for 129 AMS accounts",
          "Promote India/PH/VN offshore model as 30-40% cost advantage over competitors' onshore-heavy delivery",
          "Launch proactive AMS innovation program — embed AI-driven monitoring and predictive maintenance into contracts",
        ],
        "RISE with SAP / Cloud": [
          "Position as the go-to RISE partner — activate SAP co-sell motions leveraging validated partner status",
          "Build cloud migration factory in India with standardized tooling to reduce project timelines by 30%",
          "Target the 124 AMS accounts not yet on cloud — offer RISE migration bundles with guaranteed SLAs",
        ],
        "Data & Analytics": [
          "Invest in SAP Analytics Cloud and BW/4HANA certified resources — recruit 20+ analytics specialists in India",
          "Build AI/ML overlay capability on SAP data — GenAI-powered insights as a differentiator vs. competitors",
          "Create industry-specific analytics dashboards for Mining, BFSI, and Energy using real customer reference cases",
        ],
        "SAP BTP & Integration": [
          "Accelerate BTP developer certification program — target 50+ certified developers across India/PH by FY27",
          "Build Clean Core extension library — pre-built BTP apps for common industry scenarios",
          "Partner with SAP on BTP co-innovation — joint go-to-market for integration and extension use cases",
        ],
        "SuccessFactors / HCM": [
          "Grow SF certified consultant pool via India training program — target 30+ new certifications",
          "Bundle SuccessFactors with S/4HANA transformation deals for cross-sell revenue",
          "Build regional HR compliance templates for SG, MY, ID, AU labor regulations",
        ],
        "Customer Experience / CX": [
          "Recruit CX specialists and SAP Commerce Cloud certified consultants",
          "Develop CX demo environments showcasing omnichannel retail and CPG scenarios",
          "Partner with SAP CX team for joint demand generation in Retail/Wholesale vertical",
        ],
        "Digital Supply Chain": [
          "Leverage manufacturing industry depth — build IBP implementation accelerators",
          "Recruit Ariba procurement specialists for BFSI and Public Sector verticals",
          "Create supply chain resilience assessment offering for post-COVID enterprise buyers",
        ],
        "Sustainability Solutions": [
          "Train existing consultants on SAP Sustainability Control Tower and ESG reporting",
          "Partner with SAP sustainability team for joint go-to-market in Mining and Energy sectors",
          "Build ESG compliance reporting templates for APAC regulatory requirements",
        ],
        "Microsoft Fabric & Data Platform": [
          "Position dual-vendor (SAP+Microsoft) capability as unique differentiator vs SAP-only or MS-only competitors",
          "Build Fabric data integration accelerators connecting SAP and Microsoft ecosystems",
          "Invest in Power Platform/Copilot skills to complement SAP BTP offerings",
        ],
      };

      const serviceAreaIndex = Object.entries(industryMap).map(([service, relevantIndustries]) => {
        const marketDemand = prospects.filter(p => {
          const ind = p.broaderIndustry || p.industry;
          return relevantIndustries.includes(ind);
        }).length;

        const existingBase = customers.filter(c => {
          return relevantIndustries.some(ri => c.industryGroup.toLowerCase().includes(ri.toLowerCase().split(" ")[0]));
        }).length;

        const amsServiceWeights: Record<string, number> = {
          "S/4HANA Transformation": 0.8,
          "RISE with SAP / Cloud": 0.6,
          "Application Management Services": 1.0,
          "SAP BTP & Integration": 0.3,
          "SuccessFactors / HCM": 0.2,
          "Customer Experience / CX": 0.2,
          "Data & Analytics": 0.4,
          "Digital Supply Chain": 0.5,
          "Sustainability Solutions": 0.15,
          "Microsoft Fabric & Data Platform": 0.35,
        };
        const amsCountriesInScope = ["Singapore", "Malaysia", "Indonesia", "Australia"];
        const amsInScope = ams.filter(a => a.category === "Matched" && amsCountriesInScope.includes(a.country));
        const serviceWeight = amsServiceWeights[service] || 0.3;
        const amsPresence = Math.round(amsInScope.length * serviceWeight);

        const maxDemand = Math.max(prospects.length, 1);
        const maxBase = Math.max(customers.length, 1);
        const maxAMS = Math.max(ams.length, 1);

        const normDemand = (marketDemand / maxDemand) * 100;
        const normBase = (existingBase / maxBase) * 100;
        const normAMS = (amsPresence / maxAMS) * 100;
        const sp = skillProfiles[service] || { score: 40, note: "General SAP consulting capability" };
        const normSkill = sp.score;

        const score = Math.round((normDemand * 0.30) + (normBase * 0.25) + (normAMS * 0.20) + (normSkill * 0.25));
        const cappedScore = Math.min(score, 100);

        const winProb = cappedScore >= 50 ? "High" : cappedScore >= 30 ? "Medium" : "Low";
        const winProbPct = cappedScore >= 50 ? Math.min(60 + Math.round((cappedScore - 50) * 0.3), 80) : cappedScore >= 30 ? Math.min(35 + Math.round((cappedScore - 30) * 0.5), 55) : Math.max(15, Math.round(cappedScore * 0.7));
        const actions = serviceActions[service] || [
          "Build certified resource pool for this service area",
          "Develop reference cases and industry-specific accelerators",
          "Activate SAP co-sell and partner ecosystem motions",
        ];

        return {
          service,
          marketDemand,
          existingBase,
          amsPresence,
          skillProfileScore: sp.score,
          skillProfileNote: sp.note,
          score: cappedScore,
          formula: `CSI = (demand[${marketDemand}]/${maxDemand} × 0.30) + (base[${existingBase}]/${maxBase} × 0.25) + (ams[${amsPresence}]/${maxAMS} × 0.20) + (skill[${sp.score}] × 0.25) = ${cappedScore}/100`,
          breakdown: {
            demandComponent: Math.round(normDemand * 0.30),
            baseComponent: Math.round(normBase * 0.25),
            amsComponent: Math.round(normAMS * 0.20),
            skillComponent: Math.round(normSkill * 0.25),
          },
          winProbability: winProb,
          winProbabilityPct: winProbPct,
          explanation: `NTT DATA scores ${cappedScore}% CSI for ${service} — combining ${marketDemand} addressable prospects (demand), ${existingBase} existing customers (reference-ability), AMS presence, and a skill profile of ${sp.score}/100 from 14,400+ global SAP consultants with offshore delivery in India, Philippines, and Vietnam.`,
          actions,
        };
      }).sort((a, b) => b.score - a.score);

      const industryGroups = new Map<string, { total: number; migration: number; nttCustomers: number }>();
      prospects.forEach(p => {
        const ind = p.broaderIndustry || p.industry || "Other";
        const entry = industryGroups.get(ind) || { total: 0, migration: 0, nttCustomers: 0 };
        entry.total++;
        if (p.migrationTarget === "Migration Target") entry.migration++;
        if (p.nttCustomer === "Existing Customer") entry.nttCustomers++;
        industryGroups.set(ind, entry);
      });

      const maxIndustryTotal = Math.max(...Array.from(industryGroups.values()).map(v => v.total), 1);
      const maxIndustryCustomers = Math.max(...Array.from(industryGroups.values()).map(v => v.nttCustomers), 1);

      const industryStrengthIndex = Array.from(industryGroups.entries())
        .filter(([_, v]) => v.total >= 2)
        .map(([industry, stats]) => {
          const migrationRate = stats.total > 0 ? stats.migration / stats.total : 0;
          const normPool = (stats.total / maxIndustryTotal) * 100;
          const normMigRate = migrationRate * 100;
          const normCustomers = (stats.nttCustomers / maxIndustryCustomers) * 100;
          const score = Math.round((normPool * 0.35) + (normMigRate * 0.35) + (normCustomers * 0.3));

          return {
            industry,
            prospectPool: stats.total,
            migrationTargets: stats.migration,
            migrationRate: Math.round(migrationRate * 100),
            customerBase: stats.nttCustomers,
            score: Math.min(score, 100),
            formula: `ISI = (pool[${stats.total}]/${maxIndustryTotal} × 0.35) + (migRate[${Math.round(migrationRate * 100)}%] × 0.35) + (customers[${stats.nttCustomers}]/${maxIndustryCustomers} × 0.3) = ${Math.min(score, 100)}/100`,
          };
        })
        .sort((a, b) => b.score - a.score);

      const countryGroups = new Map<string, { prospects: number; migration: number; nttCustomers: number; amsCount: number; amsValue: number }>();
      const focusCountries = ["Singapore", "Malaysia", "Indonesia", "Australia/NZ"];

      focusCountries.forEach(c => countryGroups.set(c, { prospects: 0, migration: 0, nttCustomers: 0, amsCount: 0, amsValue: 0 }));

      prospects.forEach(p => {
        const entry = countryGroups.get(p.country);
        if (entry) {
          entry.prospects++;
          if (p.migrationTarget === "Migration Target") entry.migration++;
          if (p.nttCustomer === "Existing Customer") entry.nttCustomers++;
        }
      });

      ams.forEach(a => {
        const country = a.country === "Australia" ? "Australia/NZ" : a.country;
        const entry = countryGroups.get(country);
        if (entry) {
          entry.amsCount++;
          entry.amsValue += a.amsContractValue;
        }
      });

      const maxProspects = Math.max(...Array.from(countryGroups.values()).map(v => v.prospects), 1);
      const maxAMSCount = Math.max(...Array.from(countryGroups.values()).map(v => v.amsCount), 1);

      const geographyIndex = Array.from(countryGroups.entries()).map(([country, stats]) => {
        const normProspects = (stats.prospects / maxProspects) * 100;
        const migRate = stats.prospects > 0 ? (stats.migration / stats.prospects) : 0;
        const normMig = migRate * 100;
        const normNTT = stats.prospects > 0 ? (stats.nttCustomers / stats.prospects) * 100 : 0;
        const normAMS = (stats.amsCount / maxAMSCount) * 100;

        const score = Math.round((normProspects * 0.3) + (normMig * 0.25) + (normNTT * 0.2) + (normAMS * 0.25));

        return {
          country,
          prospectCount: stats.prospects,
          migrationTargets: stats.migration,
          existingCustomers: stats.nttCustomers,
          amsCustomers: stats.amsCount,
          amsContractValue: stats.amsValue,
          score: Math.min(score, 100),
          formula: `GSI = (prospects[${stats.prospects}]/${maxProspects} × 0.3) + (migRate[${Math.round(migRate * 100)}%] × 0.25) + (nttRate[${Math.round(normNTT)}%] × 0.2) + (ams[${stats.amsCount}]/${maxAMSCount} × 0.25) = ${Math.min(score, 100)}/100`,
        };
      }).sort((a, b) => b.score - a.score);

      const competitors: Record<string, { name: string; strengths: string[]; weakAreas: string[]; apacFocus: string; sapTier: string; aiCapability: string; marketShare: string }> = {
        accenture: {
          name: "Accenture",
          strengths: ["S/4HANA Transformation", "RISE with SAP / Cloud", "Data & Analytics", "Customer Experience / CX"],
          weakAreas: ["Application Management Services"],
          apacFocus: "Broad coverage, premium pricing",
          sapTier: "SAP Platinum Partner",
          aiCapability: "#1 AI consulting, $4.1B GenAI bookings, 22% market share",
          marketShare: "~18% APAC SAP services",
        },
        deloitte: {
          name: "Deloitte",
          strengths: ["S/4HANA Transformation", "RISE with SAP / Cloud", "Sustainability Solutions", "SuccessFactors / HCM"],
          weakAreas: ["Application Management Services", "Microsoft Fabric & Data Platform"],
          apacFocus: "Strong in Australia, growing SEA",
          sapTier: "SAP Global Strategic Partner",
          aiCapability: "Brownfield+ AI migration accelerators, SAP Green Ledger",
          marketShare: "~15% APAC SAP services",
        },
        tcs: {
          name: "TCS",
          strengths: ["S/4HANA Transformation", "Application Management Services", "Data & Analytics", "Digital Supply Chain"],
          weakAreas: ["Sustainability Solutions", "Customer Experience / CX"],
          apacFocus: "IDC Leader APAC, cost advantage from India delivery",
          sapTier: "SAP Platinum Partner",
          aiCapability: "TCS Pace Port, Agile Innovation Cloud",
          marketShare: "~12% APAC SAP services",
        },
        infosys: {
          name: "Infosys",
          strengths: ["S/4HANA Transformation", "RISE with SAP / Cloud", "Digital Supply Chain"],
          weakAreas: ["Sustainability Solutions", "Microsoft Fabric & Data Platform"],
          apacFocus: "Strong manufacturing/retail, India base",
          sapTier: "SAP Platinum Partner",
          aiCapability: "200 S/4HANA cloud projects, $800M AI bookings",
          marketShare: "~8% APAC SAP services",
        },
        wipro: {
          name: "Wipro",
          strengths: ["S/4HANA Transformation", "Application Management Services", "SAP BTP & Integration"],
          weakAreas: ["Customer Experience / CX", "Sustainability Solutions"],
          apacFocus: "Hybrid cloud, 45% Azure/36% AWS SAP customers",
          sapTier: "SAP Platinum Partner",
          aiCapability: "Blockchain supply chain, hybrid cloud AI",
          marketShare: "~6% APAC SAP services",
        },
        ibm: {
          name: "IBM",
          strengths: ["RISE with SAP / Cloud", "SAP BTP & Integration", "Data & Analytics"],
          weakAreas: ["Application Management Services", "Digital Supply Chain"],
          apacFocus: "Infrastructure leader, 15 countries hybrid cloud",
          sapTier: "SAP Global Strategic Partner",
          aiCapability: "Power Virtual Server for RISE, 90-day migration, watsonx",
          marketShare: "~7% APAC SAP services",
        },
      };

      const competitiveMatrix = serviceAreaIndex.map(sa => {
        const competitorsInArea = Object.values(competitors).filter(c => c.strengths.includes(sa.service));
        const competitorCount = competitorsInArea.length;
        const competitorsWeak = Object.values(competitors).filter(c => c.weakAreas.includes(sa.service));

        let position: string;
        let reasoning: string;

        if (sa.score >= 60 && competitorCount <= 2) {
          position = "Lead";
          reasoning = `Strong capability (CSI ${sa.score}) with only ${competitorCount} major competitors`;
        } else if (sa.score >= 50 && competitorCount <= 3) {
          position = "Compete";
          reasoning = `Good capability (CSI ${sa.score}) competing with ${competitorCount} players`;
        } else if (sa.score >= 30 && competitorsWeak.length >= 2) {
          position = "Niche";
          reasoning = `Moderate capability (CSI ${sa.score}) but ${competitorsWeak.length} competitors are weak here`;
        } else {
          position = "Develop";
          reasoning = `Growing area (CSI ${sa.score}) with ${competitorCount} established competitors`;
        }

        const advantageScore = Math.round(
          (sa.score * 0.4) +
          ((6 - competitorCount) / 6 * 100 * 0.3) +
          (competitorsWeak.length / 6 * 100 * 0.3)
        );

        return {
          service: sa.service,
          position,
          nttScore: sa.score,
          competitorCount,
          competitorsStrong: competitorsInArea.map(c => c.name),
          competitorsWeak: competitorsWeak.map(c => c.name),
          advantageScore: Math.min(advantageScore, 100),
          reasoning,
          formula: `AdvScore = (CSI[${sa.score}] × 0.4) + (gap[(6-${competitorCount})/6] × 0.3) + (weakComp[${competitorsWeak.length}/6] × 0.3) = ${Math.min(advantageScore, 100)}/100`,
        };
      }).sort((a, b) => b.advantageScore - a.advantageScore);

      const aiPlatforms = [
        {
          name: "SAP Joule",
          category: "AI Copilot",
          nttCapability: "Embedded in S/4HANA Cloud — all 193 migration targets are Joule-ready",
          demandIndicator: prospects.filter(p => p.migrationTarget === "Migration Target").length,
          demandLabel: "Migration targets (Joule-eligible)",
          nttDifferentiator: "RISE with SAP Validated Partner (1 of 8 globally)",
          maturity: "Production",
        },
        {
          name: "SAP BTP AI Services",
          category: "AI Platform",
          nttCapability: "AI Core, AI Launchpad, HANA Vector Engine integration",
          demandIndicator: prospects.length,
          demandLabel: "All SAP prospects (BTP-eligible)",
          nttDifferentiator: "GenAI Connector — 12 weeks to production",
          maturity: "Production",
        },
        {
          name: "Microsoft Fabric",
          category: "Data & Analytics Platform",
          nttCapability: "24,000+ Microsoft certified specialists, dedicated Global BU for Microsoft Cloud",
          demandIndicator: Math.round(prospects.length * 0.7),
          demandLabel: "Estimated prospects needing unified data analytics",
          nttDifferentiator: "2025 Microsoft GSI Growth Champion; SAP BDC Connect for Fabric (zero-copy)",
          maturity: "Growth",
        },
        {
          name: "Azure OpenAI / AI Foundry",
          category: "GenAI Platform",
          nttCapability: "Virtual SAP Consultant on Azure Marketplace (GPT-4o); 70% dev time reduction",
          demandIndicator: Math.round(prospects.length * 0.6),
          demandLabel: "Estimated GenAI-applicable prospect base",
          nttDifferentiator: "Production tool saving 50-70% cost; GenAI Accelerated Program saves 100 dev days",
          maturity: "Production",
        },
        {
          name: "GenAI Consulting",
          category: "Advisory & Implementation",
          nttCapability: "AI Exploration Workshops, GenAI Playbook with industry use cases",
          demandIndicator: prospects.length,
          demandLabel: "All prospects (cross-industry GenAI demand)",
          nttDifferentiator: "Pre-built use cases: email order automation (4wks), AI checkout assistant (4wks), contract guardian",
          maturity: "Production",
        },
        {
          name: "Intelligent Automation",
          category: "RPA + AI",
          nttCapability: "Process automation, AI-powered testing, SAP Build low-code/pro-code",
          demandIndicator: prospects.filter(p => ["Discrete Manufacturing", "CPG", "Energy & Utilities", "Energy & Utility"].includes(p.broaderIndustry || p.industry)).length,
          demandLabel: "Manufacturing/Energy prospects (automation priority)",
          nttDifferentiator: "SAP Build integration for citizen developer enablement",
          maturity: "Growth",
        },
      ];

      const aiCountryReadiness = [
        {
          country: "Singapore",
          enterpriseAIAdoption: 48,
          populationAIUsage: 66,
          govtInvestmentBn: 0.5,
          govtInvestmentDesc: "National AI Strategy 2.0, AI Verify framework, ~$500M govt programs",
          prospectCount: countryGroups.get("Singapore")?.prospects || 0,
          amsPresence: countryGroups.get("Singapore")?.amsCount || 0,
          keyTrend: "Regional AI hub, 170K businesses using AI, highest per-capita adoption in SEA",
          score: 0,
          formula: "",
        },
        {
          country: "Malaysia",
          enterpriseAIAdoption: 27,
          populationAIUsage: 35,
          govtInvestmentBn: 4.2,
          govtInvestmentDesc: "$2.2B Microsoft + $2B Google DC investment in AI infrastructure",
          prospectCount: countryGroups.get("Malaysia")?.prospects || 0,
          amsPresence: countryGroups.get("Malaysia")?.amsCount || 0,
          keyTrend: "Fastest growing AI market in SEA, 630K new AI-adopting businesses in 2025",
          score: 0,
          formula: "",
        },
        {
          country: "Indonesia",
          enterpriseAIAdoption: 28,
          populationAIUsage: 42,
          govtInvestmentBn: 1.7,
          govtInvestmentDesc: "National AI Strategy (Stranas KA), $1.7B tech/AI investment pipeline",
          prospectCount: countryGroups.get("Indonesia")?.prospects || 0,
          amsPresence: countryGroups.get("Indonesia")?.amsCount || 0,
          keyTrend: "5.9M businesses adopted AI in 2024 (10/minute), massive scale opportunity",
          score: 0,
          formula: "",
        },
        {
          country: "Australia/NZ",
          enterpriseAIAdoption: 35,
          populationAIUsage: 40,
          govtInvestmentBn: 1.0,
          govtInvestmentDesc: "National AI Centre, responsible AI framework, $1B+ private investment",
          prospectCount: countryGroups.get("Australia/NZ")?.prospects || 0,
          amsPresence: countryGroups.get("Australia/NZ")?.amsCount || 0,
          keyTrend: "Mature enterprise market, regulated sector focus, deeper AI governance adoption",
          score: 0,
          formula: "",
        },
      ];

      const maxAIProspects = Math.max(...aiCountryReadiness.map(c => c.prospectCount), 1);
      const maxAIAMS = Math.max(...aiCountryReadiness.map(c => c.amsPresence), 1);
      const maxGovtInvest = Math.max(...aiCountryReadiness.map(c => c.govtInvestmentBn), 0.1);

      aiCountryReadiness.forEach(c => {
        const normAdoption = c.enterpriseAIAdoption;
        const normProspects = (c.prospectCount / maxAIProspects) * 100;
        const govtScore = Math.round((c.govtInvestmentBn / maxGovtInvest) * 100);
        const normAMS = (c.amsPresence / maxAIAMS) * 100;

        c.score = Math.round((normAdoption * 0.3) + (normProspects * 0.3) + (govtScore * 0.2) + (normAMS * 0.2));
        c.formula = `AIR = (adoption[${c.enterpriseAIAdoption}%] × 0.3) + (prospects[${c.prospectCount}]/${maxAIProspects} × 0.3) + (govtInvest[$${c.govtInvestmentBn}B/${maxGovtInvest}B=${govtScore}] × 0.2) + (ams[${c.amsPresence}]/${maxAIAMS} × 0.2) = ${c.score}/100`;
      });

      aiCountryReadiness.sort((a, b) => b.score - a.score);

      const techAffinityWeights: Record<string, number> = {
        "Tech/Telco/Media": 95, "BFSI": 80, "Banking": 80,
        "Discrete Manufacturing": 70, "CPG": 65, "Energy & Utilities": 60, "Energy & Utility": 60,
        "Retail/Wholesale": 55, "Retail / Wholesale": 55, "Retail": 55,
        "Pharma / Lifesciences": 65, "Pharma/Healthcare": 65, "Automotive": 70,
        "Mining": 50, "Public Sector": 45, "Electronics": 75,
        "Professional Services": 60, "Manufacturing": 70,
        "Logistics & Transportation": 55, "Others": 40,
      };

      const aiIndustryReadiness = Array.from(industryGroups.entries())
        .filter(([_, v]) => v.total >= 2)
        .map(([industry, stats]) => {
          const migRate = stats.total > 0 ? stats.migration / stats.total : 0;
          const techAffinity = techAffinityWeights[industry] || 40;
          const normMig = (stats.migration / Math.max(...Array.from(industryGroups.values()).map(v => v.migration), 1)) * 100;
          const normSize = (stats.total / maxIndustryTotal) * 100;

          const score = Math.round((normMig * 0.4) + (techAffinity * 0.3) + (normSize * 0.3));
          return {
            industry,
            prospectCount: stats.total,
            migrationTargets: stats.migration,
            migrationRate: Math.round(migRate * 100),
            techAffinityScore: techAffinity,
            aiReadinessScore: Math.min(score, 100),
            formula: `AIR = (migration[${stats.migration}]/max × 0.4) + (techAffinity[${techAffinity}] × 0.3) + (size[${stats.total}]/${maxIndustryTotal} × 0.3) = ${Math.min(score, 100)}/100`,
          };
        })
        .sort((a, b) => b.aiReadinessScore - a.aiReadinessScore);

      const strategicFocus = competitiveMatrix
        .map(cm => {
          const serviceIndustries = industryMap[cm.service] || [];
          const matchingIndustries = industryStrengthIndex.filter((ind: any) =>
            serviceIndustries.some(si => si.toLowerCase() === ind.industry.toLowerCase())
          );
          const avgIndustryScore = matchingIndustries.length > 0
            ? Math.round(matchingIndustries.reduce((s: number, i: any) => s + i.score, 0) / matchingIndustries.length)
            : 0;
          const focusScore = Math.round(
            (cm.advantageScore * 0.4) + (cm.nttScore * 0.3) + (avgIndustryScore * 0.3)
          );
          return {
            area: cm.service,
            position: cm.position,
            competitiveAdvantage: cm.advantageScore,
            capabilityStrength: cm.nttScore,
            marketDemand: avgIndustryScore,
            matchingIndustryCount: matchingIndustries.length,
            focusScore: Math.min(focusScore, 100),
            recommendation: cm.position === "Lead" ? "Defend & Scale" :
              cm.position === "Compete" ? "Invest to Win" :
              cm.position === "Niche" ? "Targeted Growth" : "Build Capability",
            formula: `Focus = (advScore[${cm.advantageScore}] × 0.4) + (CSI[${cm.nttScore}] × 0.3) + (industryDemand[${avgIndustryScore} from ${matchingIndustries.length} industries] × 0.3) = ${Math.min(focusScore, 100)}/100`,
          };
        })
        .sort((a, b) => b.focusScore - a.focusScore)
        .slice(0, 7);

      const nttDifferentiators = {
        awards: [
          "Everest Group Leader & Star Performer — SAP Business Application Services 2025",
          "IDC MarketScape Leader — Asia/Pacific SAP Implementation Services 2024",
          "4 SAP Pinnacle Awards 2025",
          "Microsoft GSI Growth Champion Partner of the Year 2025",
          "RISE with SAP Validated Partner (1 of 8 globally)",
        ],
        aiStats: {
          virtualConsultantDevReduction: "70%",
          virtualConsultantCostReduction: "50-70%",
          genaiDeploymentWeeks: 12,
          genaiAcceleratorDaysSaved: 100,
          microsoftCertifiedSpecialists: "24,000+",
          sapConsultants: "14,400+",
          globalCustomers: "10,000+",
          agenticAIOpportunities: "~100 enterprise opportunities in 90 days",
        },
      };

      res.json({
        serviceAreaIndex,
        industryStrengthIndex,
        geographyIndex,
        competitiveMatrix,
        competitors: Object.values(competitors),
        aiPlatforms,
        aiCountryReadiness,
        aiIndustryReadiness,
        strategicFocus,
        nttDifferentiators,
        metadata: {
          totalProspects: prospects.length,
          totalCustomers: customers.length,
          totalAMS: ams.length,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/gtm-plan", (_req, res) => {
    try {
      const prospects = getProspects();
      const customers = getCustomers();
      const ams = getAMSCustomers();

      const competitorKeywords = [
        "deloitte", "dxc", "capgemini", "accenture", "infosys",
        "tata consultancy", "tcs ", "cognizant", "hcl technologies",
        "tech mahindra", "fujitsu", "sap se",
      ];
      const filteredProspects = prospects.filter(p => {
        const nameLower = p.accountName.toLowerCase();
        if (nameLower.includes("wipro unza")) return true;
        return !competitorKeywords.some(kw => nameLower.includes(kw));
      });

      const focusCountryMap: Record<string, string> = { "Australia": "Australia/NZ", "BU Malaysia": "Malaysia" };
      const focusCountries = ["Singapore", "Malaysia", "Indonesia", "Australia/NZ"];
      const prospectNamesLower = new Set(filteredProspects.map(p => p.accountName.toLowerCase().trim()));

      const amsInScope = ams.filter(a => {
        const mapped = focusCountryMap[a.country] || a.country;
        if (!focusCountries.includes(mapped)) return false;
        const amsNameLower = (a.nttCustomerName || "").toLowerCase().trim();
        if (competitorKeywords.some(kw => amsNameLower.includes(kw)) && !amsNameLower.includes("wipro unza")) return false;
        return !prospectNamesLower.has(amsNameLower);
      });

      const amsNotOnCloud = amsInScope.filter(a => a.moveToCloud === "No" || !a.moveToCloud);
      const amsMatched = amsInScope.filter(a => a.category === "Matched");
      const amsUpsellPipelineM = Math.round(amsInScope.length * 250000 / 1e6 * 10) / 10;
      const amsExpectedRevenueM = Math.round(amsUpsellPipelineM * 0.45 * 10) / 10;

      const amsTopTargets = [...amsInScope].sort((a, b) => (b.amsContractValue || 0) - (a.amsContractValue || 0)).slice(0, 10).map(a => ({
        name: a.nttCustomerName,
        country: focusCountryMap[a.country] || a.country,
        contractValueK: Math.round((a.amsContractValue || 0) / 1000),
        moveToCloud: a.moveToCloud || "No",
        category: a.category,
        sapName: a.sapCustomerName,
      }));

      const amsCountryBreakdown = focusCountries.map(c => {
        const inC = amsInScope.filter(a => (focusCountryMap[a.country] || a.country) === c);
        return { country: c, count: inC.length, notOnCloud: inC.filter(a => a.moveToCloud === "No" || !a.moveToCloud).length };
      }).filter(c => c.count > 0);

      const amsUpsell = {
        totalAccounts: amsInScope.length,
        matchedSapIB: amsMatched.length,
        nttUnique: amsInScope.length - amsMatched.length,
        notOnCloud: amsNotOnCloud.length,
        avgDealSizeK: 250,
        pipelineM: amsUpsellPipelineM,
        expectedRevenueM: amsExpectedRevenueM,
        winRatePct: 45,
        topTargets: amsTopTargets,
        countryBreakdown: amsCountryBreakdown,
        upsellOpportunities: [
          "S/4HANA Migration — ECC customers on AMS not yet on cloud",
          "RISE with SAP — Convert on-prem managed services to cloud-managed",
          "Analytics & BTP — Add analytics, integration, and extension services",
          "AMS Expansion — Increase scope of existing managed services contracts",
        ],
        formula: `Pipeline = ${amsInScope.length} AMS accounts × $250K avg upsell = $${amsUpsellPipelineM}M → expected rev $${amsExpectedRevenueM}M (45% win rate — warm relationship)`,
      };

      const industryScores: Record<string, number> = {
        "Mining": 7, "Energy & Utilities": 7, "Energy & Utility": 7, "Oil and Gas": 7, "Oil refining MNC, group sales": 6,
        "BFSI": 6, "Banking": 6, "Discrete Manufacturing": 6, "Process Manufacturing": 6, "Manufacturing": 6,
        "CPG": 5, "Consumer Products": 5, "FMCG subsidiary, Indian MNC\t": 5,
        "Retail": 4, "Retail/Wholesale": 4, "Retail / Wholesale": 4, "Wholesale Distribution": 4,
        "Automotive": 4, "Japanese automotive": 4, "Automotive MNC": 4,
        "Pharma / Lifesciences": 4, "Pharma/Healthcare": 4,
        "Public Sector": 4, "Tech/Telco/Media": 3, "Telecommunication": 3, "Electronics": 3,
        "Logistics & Transportation": 3, "AVIATION": 3,
        "Utilities": 5, "Engineering": 3, "Hospitality": 2,
      };
      const countryScores: Record<string, number> = {
        "Indonesia": 3, "Australia/NZ": 2, "Malaysia": 2, "Singapore": 1,
      };

      const scoredProspects = filteredProspects.map(p => {
        const migrationScore = p.migrationTarget === "Migration Target" ? 30 : 0;
        const managedSvcScore = p.migrationTarget === "Managed Services Potential" ? 18 : 0;
        const sapIBScore = p.sapInstallBase === "Yes" ? 15 : 0;
        const nttCustomerScore = p.nttCustomer === "Existing Customer" ? 12 : 0;
        const rev = Math.max(p.revenue || 0, 1e6);
        const revenueScore = Math.min(15, Math.round(Math.log10(rev) / Math.log10(400e9) * 15));
        const ind = p.broaderIndustry || p.industry || "";
        const indScore = industryScores[ind] || 2;
        const cntScore = countryScores[p.country] || 1;
        const totalScore = migrationScore + managedSvcScore + sapIBScore + nttCustomerScore + revenueScore + indScore + cntScore;

        let assignedTier: string;
        let tierSource: string;
        if (p.sourceTier && p.country === "Singapore") {
          tierSource = "file";
          if (p.sourceTier === "Tier 1") assignedTier = "Strategic";
          else if (p.sourceTier === "Tier 2") assignedTier = "Growth";
          else assignedTier = "Nurture";
        } else {
          tierSource = "computed";
          if (totalScore >= 67) assignedTier = "Strategic";
          else if (totalScore >= 47) assignedTier = "Growth";
          else assignedTier = "Nurture";
        }

        return {
          ...p,
          score: totalScore,
          assignedTier,
          tierSource,
          scoreBreakdown: {
            migrationScore,
            managedSvcScore,
            sapIBScore,
            nttCustomerScore,
            revenueScore,
            industryScore: indScore,
            industryMatched: ind,
            countryScore: cntScore,
            totalScore,
          },
        };
      });

      const tier1 = scoredProspects.filter(p => p.assignedTier === "Strategic");
      const tier2 = scoredProspects.filter(p => p.assignedTier === "Growth");
      const tier3 = scoredProspects.filter(p => p.assignedTier === "Nurture");

      function tierStats(tierProspects: typeof scoredProspects, tierName: string, dealSizeMin: number, dealSizeMax: number, cycleMonths: number) {
        const avgScore = tierProspects.length > 0 ? Math.round(tierProspects.reduce((s, p) => s + p.score, 0) / tierProspects.length) : 0;
        const industries = new Map<string, number>();
        const countries = new Map<string, number>();
        tierProspects.forEach(p => {
          const ind = p.broaderIndustry || p.industry;
          industries.set(ind, (industries.get(ind) || 0) + 1);
          countries.set(p.country, (countries.get(p.country) || 0) + 1);
        });
        const topIndustries = Array.from(industries.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));
        const countryBreakdown = Array.from(countries.entries()).sort((a, b) => b[1] - a[1]).map(([country, count]) => ({ country, count }));
        const existingCustomers = tierProspects.filter(p => p.nttCustomer === "Existing Customer").length;
        const netNew = tierProspects.filter(p => p.nttCustomer === "Net New Name").length;
        const migrationTargets = tierProspects.filter(p => p.migrationTarget === "Migration Target").length;
        const avgDealSize = (dealSizeMin + dealSizeMax) / 2;
        const topAccounts = tierProspects.sort((a, b) => b.score - a.score || b.revenue - a.revenue).slice(0, 10).map(p => ({
          name: p.accountName,
          country: p.country,
          industry: p.broaderIndustry || p.industry,
          score: p.score,
          revenue: p.revenue,
          relationship: p.nttCustomer,
          migration: p.migrationTarget,
          tierSource: p.tierSource,
          sourceTier: p.sourceTier || null,
          scoreBreakdown: p.scoreBreakdown,
        }));

        return {
          tier: tierName,
          count: tierProspects.length,
          avgScore,
          scoreRange: tierProspects.length > 0 ? `${Math.min(...tierProspects.map(p => p.score))}-${Math.max(...tierProspects.map(p => p.score))}` : "N/A",
          tierAssignmentMethod: tierProspects.some(p => p.tierSource === "file") ? "Source file (SG: NTT Urgency) + Computed score (others)" : "Computed score formula",
          existingCustomers,
          netNew,
          migrationTargets,
          topIndustries,
          countryBreakdown,
          topAccounts,
          dealSizeRange: `$${dealSizeMin >= 1e6 ? (dealSizeMin / 1e6).toFixed(0) + "M" : (dealSizeMin / 1000).toFixed(0) + "K"}-$${dealSizeMax >= 1e6 ? (dealSizeMax / 1e6).toFixed(0) + "M" : (dealSizeMax / 1000).toFixed(0) + "K"}`,
          avgDealSizeK: avgDealSize / 1000,
          cycleMonths,
          pipelinePotentialM: Math.round(tierProspects.length * avgDealSize / 1e6 * 10) / 10,
          formula: `Pipeline = ${tierProspects.length} accounts × $${avgDealSize >= 1e6 ? (avgDealSize / 1e6).toFixed(0) + "M" : (avgDealSize / 1000).toFixed(0) + "K"} avg deal = $${(tierProspects.length * avgDealSize / 1e6).toFixed(1)}M`,
        };
      }

      const t1PenetrationY1 = 0.15;
      const t1ActiveY1 = Math.round(tier1.length * t1PenetrationY1);
      const t1AvgDeal = 10000000;
      const t1Y1PipelineM = Math.round(t1ActiveY1 * t1AvgDeal / 1e6 * 10) / 10;

      const tierData = [
        {
          ...tierStats(tier1, "Strategic", 5000000, 15000000, 9),
          approach: "High-Touch Direct Sales",
          motion: "Executive-led engagement with dedicated account teams. CxO-level relationships, custom solution workshops, multi-year transformation roadmaps.",
          winRatePct: 35,
          channels: ["Direct Sales", "Executive Briefings", "SAP Co-Sell", "Customer Success"],
          penetrationRateY1Pct: t1PenetrationY1 * 100,
          activeAccountsY1: t1ActiveY1,
          y1PipelineM: t1Y1PipelineM,
        },
        {
          ...tierStats(tier2, "Growth", 200000, 500000, 6),
          approach: "Blended Direct + Partner",
          motion: "Solution-led approach combining direct account management with SAP partner ecosystem. Focused on specific use cases (migration, cloud, AMS).",
          winRatePct: 25,
          channels: ["Direct Sales", "SAP Partner Events", "Industry Webinars", "Digital Outreach"],
        },
        {
          ...tierStats(tier3, "Nurture", 50000, 200000, 4),
          approach: "Digital & Event-Led",
          motion: "Scalable digital engagement through content marketing, SAP community events, and automated nurture sequences. Convert to Growth tier over time.",
          winRatePct: 15,
          channels: ["Digital Marketing", "SAP Events", "Content Syndication", "Partner Referrals"],
        },
      ];

      const t2PipeM = tierData[1].pipelinePotentialM;
      const t3PipeM = tierData[2].pipelinePotentialM;
      const prospectPipeline = Math.round((t1Y1PipelineM + t2PipeM + t3PipeM) * 10) / 10;
      const totalPipeline = Math.round((prospectPipeline + amsUpsellPipelineM) * 10) / 10;
      const prospectWeightedRev = (t1Y1PipelineM * 0.35) + (t2PipeM * 0.25) + (t3PipeM * 0.15);
      const expectedRevenueY1 = Math.round((prospectWeightedRev + amsExpectedRevenueM) * 10) / 10;

      const countryMarketData: Record<string, { marketSizeM: number; cagr: number }> = {
        "Singapore": { marketSizeM: 493, cagr: 9.5 },
        "Malaysia": { marketSizeM: 350, cagr: 10.0 },
        "Indonesia": { marketSizeM: 575, cagr: 11.0 },
        "Australia/NZ": { marketSizeM: 1200, cagr: 8.2 },
      };

      const demandAreaDefsGTM = [
        {
          area: "S/4HANA Migration",
          relevantIndustries: ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Automotive", "Pharma / Lifesciences", "Pharma/Healthcare", "Tech/Telco/Media", "Public Sector", "Others", "Banking", "Electronics", "Manufacturing", "Logistics & Transportation", "Professional Services", "Energy & Utility"],
          marketGrowthPct: 25.9,
          urgency: "Critical" as const,
          tier1Tactic: "Executive migration assessment workshops with CxO sponsors — ECC 2027 countdown, quick-start S/4HANA packages with fixed-price PoC",
          tier2Tactic: "Migration readiness digital campaigns — webinars, ROI calculators, self-service assessment tools with partner co-sell",
        },
        {
          area: "AI-First (SAP Joule & GenAI)",
          relevantIndustries: ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG", "Energy & Utilities", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Banking"],
          marketGrowthPct: 36.9,
          urgency: "High" as const,
          tier1Tactic: "Executive AI readiness workshops — demonstrate Joule integration with S/4HANA, build business case for GenAI-powered operations with CxO sponsors",
          tier2Tactic: "AI use-case discovery workshops via industry events — showcase SAP AI copilot demos, Clean Core readiness assessments for AI activation",
        },
        {
          area: "RISE with SAP / Cloud ERP",
          relevantIndustries: ["Discrete Manufacturing", "Energy & Utilities", "CPG", "Tech/Telco/Media", "BFSI", "Retail/Wholesale", "Retail / Wholesale", "Retail"],
          marketGrowthPct: 15.0,
          urgency: "High" as const,
          tier1Tactic: "RISE co-sell with SAP — joint executive sessions, custom cloud migration roadmaps leveraging NTT RISE validation (1 of 8 globally)",
          tier2Tactic: "RISE migration bundles with AMS — standardized cloud migration packages, partner event showcases, offshore cost advantage positioning",
        },
        {
          area: "Clean Core & BTP Extensions",
          relevantIndustries: ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG"],
          marketGrowthPct: 18.0,
          urgency: "High" as const,
          tier1Tactic: "Clean Core technical workshops — custom extension audit, BTP integration roadmap with dedicated SA engagement",
          tier2Tactic: "BTP developer community events — pre-built extension demos, Clean Core assessment tools, digital-led certification workshops",
        },
        {
          area: "Sustainability & ESG",
          relevantIndustries: ["Energy & Utilities", "Energy & Utility", "Mining", "Discrete Manufacturing", "CPG", "Public Sector"],
          marketGrowthPct: 20.0,
          urgency: "Medium" as const,
          tier1Tactic: "Executive ESG strategy sessions — SAP Sustainability Control Tower demos, regulatory compliance roadmaps for mining & energy CxOs",
          tier2Tactic: "Industry sustainability benchmarking webinars — ESG reporting automation demos, peer comparison workshops",
        },
      ];

      const countryGTMPlays = ["Singapore", "Malaysia", "Indonesia", "Australia/NZ"].map(country => {
        const countryProspects = scoredProspects.filter(p => p.country === country);
        const t1 = countryProspects.filter(p => p.assignedTier === "Strategic");
        const t2 = countryProspects.filter(p => p.assignedTier === "Growth");
        const t3 = countryProspects.filter(p => p.assignedTier === "Nurture");
        const migCount = countryProspects.filter(p => p.migrationTarget === "Migration Target").length;
        const nttCust = countryProspects.filter(p => p.nttCustomer === "Existing Customer").length;
        const amsInCountry = ams.filter(a => {
          const c = a.country === "BU Malaysia" ? "Malaysia" : a.country;
          return c === country || (country === "Australia/NZ" && c === "Australia");
        });

        const market = countryMarketData[country] || { marketSizeM: 500, cagr: 9 };

        const totalAccounts = countryProspects.length;
        const t1ActiveCountry = Math.round(t1.length * t1PenetrationY1);
        const countryPipeline = Math.round((t1ActiveCountry * 10 + t2.length * 0.35 + t3.length * 0.125) * 10) / 10;
        const countryExpectedRev = Math.round((t1ActiveCountry * 10 * 0.35 + t2.length * 0.35 * 0.25 + t3.length * 0.125 * 0.15) * 10) / 10;

        const q1Pipeline = Math.round(countryPipeline * 0.15 * 10) / 10;
        const q2Pipeline = Math.round(countryPipeline * 0.25 * 10) / 10;
        const q3Pipeline = Math.round(countryPipeline * 0.30 * 10) / 10;
        const q4Pipeline = Math.round(countryPipeline * 0.30 * 10) / 10;

        let playName: string, leadOffering: string, primaryMotion: string;
        if (migCount / Math.max(totalAccounts, 1) > 0.7) {
          playName = "ECC Migration Blitz";
          leadOffering = "S/4HANA Migration & RISE with SAP";
          primaryMotion = "Migration urgency-led — ECC end-of-support countdown, migration assessment workshops, quick-start packages";
        } else if (nttCust / Math.max(totalAccounts, 1) > 0.4) {
          playName = "Customer Expansion Drive";
          leadOffering = "Cross-sell AMS, Analytics & Cloud";
          primaryMotion = "Existing relationship leverage — expand wallet share through AMS upsell, analytics add-ons, cloud migration";
        } else if (amsInCountry.length > 30) {
          playName = "AMS-to-Transform Play";
          leadOffering = "AMS Optimization + S/4HANA Roadmap";
          primaryMotion = "AMS base activation — transform managed services relationships into transformation deals";
        } else {
          playName = "Market Penetration";
          leadOffering = "S/4HANA Migration & Cloud ERP";
          primaryMotion = "New logo acquisition — SAP event presence, digital campaigns, partner referral activation";
        }

        const topTargets = countryProspects.sort((a, b) => b.score - a.score || b.revenue - a.revenue).slice(0, 5).map(p => ({
          name: p.accountName,
          score: p.score,
          industry: p.broaderIndustry || p.industry,
          relationship: p.nttCustomer,
          migration: p.migrationTarget,
        }));

        const attackPlans = demandAreaDefsGTM.map(da => {
          const matchingAll = countryProspects.filter(p => da.relevantIndustries.includes(p.broaderIndustry || p.industry));
          const t1Targets = matchingAll.filter(p => p.assignedTier === "Strategic");
          const t2Targets = matchingAll.filter(p => p.assignedTier === "Growth");
          const migRelevant = matchingAll.filter(p => p.migrationTarget === "Migration Target").length;

          const demandIntensity = Math.round(
            (matchingAll.length / Math.max(countryProspects.length, 1)) * 100 * 0.3 +
            (migRelevant / Math.max(matchingAll.length, 1)) * 100 * 0.3 +
            Math.min(da.marketGrowthPct / 40 * 100, 100) * 0.2 +
            (da.urgency === "Critical" ? 100 : da.urgency === "High" ? 75 : 50) * 0.2
          );

          const t1Active = Math.round(t1Targets.length * t1PenetrationY1);
          const areaPipeline = Math.round(
            (t1Active * 10 + t2Targets.length * 0.35) * 10
          ) / 10;

          return {
            demandArea: da.area,
            demandIntensity: Math.min(demandIntensity, 100),
            marketGrowthPct: da.marketGrowthPct,
            urgency: da.urgency,
            tier1Targets: t1Targets.length,
            tier2Targets: t2Targets.length,
            tier1Tactic: da.tier1Tactic,
            tier2Tactic: da.tier2Tactic,
            estimatedPipelineM: areaPipeline,
            topIndustries: [...new Set(matchingAll.map(p => p.broaderIndustry || p.industry))].slice(0, 4),
          };
        }).filter(ap => ap.tier1Targets + ap.tier2Targets > 0).sort((a, b) => b.demandIntensity - a.demandIntensity);

        return {
          country,
          playName,
          leadOffering,
          primaryMotion,
          totalAccounts,
          tier1Count: t1.length,
          tier2Count: t2.length,
          tier3Count: t3.length,
          migrationTargets: migCount,
          existingCustomers: nttCust,
          amsAccounts: amsInCountry.length,
          pipelineM: countryPipeline,
          expectedRevenueM: countryExpectedRev,
          quarterlyTargets: { q1: q1Pipeline, q2: q2Pipeline, q3: q3Pipeline, q4: q4Pipeline },
          topTargets,
          attackPlans,
          formula: `Pipeline = (T1[${t1ActiveCountry} of ${t1.length} @ 15% pen]×$10M + T2[${t2.length}]×$350K + T3[${t3.length}]×$125K) = $${countryPipeline}M → expected rev $${countryExpectedRev}M`,
        };
      }).sort((a, b) => b.pipelineM - a.pipelineM);

      const totalProspectAccounts = scoredProspects.length;
      const totalAccounts = totalProspectAccounts + amsUpsell.totalAccounts;
      const aesNeeded = Math.ceil(tier1.length / 8) + Math.ceil(tier2.length / 15);
      const sasNeeded = Math.ceil(tier1.length / 10) + Math.ceil((tier2.length + tier3.length) / 25);
      const bdrsNeeded = Math.ceil(tier3.length / 30) + Math.ceil(tier2.length / 20);
      const avgCostPerAE = 180000;
      const avgCostPerSA = 160000;
      const avgCostPerBDR = 90000;
      const totalHeadcount = aesNeeded + sasNeeded + bdrsNeeded;
      const totalInvestment = (aesNeeded * avgCostPerAE) + (sasNeeded * avgCostPerSA) + (bdrsNeeded * avgCostPerBDR);
      const revenuePerAE = aesNeeded > 0 ? Math.round(expectedRevenueY1 / aesNeeded * 100) / 100 : 0;

      const salesEffort = {
        roles: [
          {
            role: "Account Executives",
            count: aesNeeded,
            rationale: `Tier 1: 1 AE per 8 strategic accounts (${Math.ceil(tier1.length / 8)}), Tier 2: 1 AE per 15 growth accounts (${Math.ceil(tier2.length / 15)})`,
            avgCostK: avgCostPerAE / 1000,
            totalCostK: (aesNeeded * avgCostPerAE) / 1000,
          },
          {
            role: "Solution Architects",
            count: sasNeeded,
            rationale: `Tier 1: 1 SA per 10 accounts (${Math.ceil(tier1.length / 10)}), Tier 2+3: 1 SA per 25 accounts (${Math.ceil((tier2.length + tier3.length) / 25)})`,
            avgCostK: avgCostPerSA / 1000,
            totalCostK: (sasNeeded * avgCostPerSA) / 1000,
          },
          {
            role: "Business Dev Reps",
            count: bdrsNeeded,
            rationale: `Tier 3: 1 BDR per 30 nurture accounts (${Math.ceil(tier3.length / 30)}), Tier 2: 1 BDR per 20 accounts (${Math.ceil(tier2.length / 20)})`,
            avgCostK: avgCostPerBDR / 1000,
            totalCostK: (bdrsNeeded * avgCostPerBDR) / 1000,
          },
        ],
        totalHeadcount,
        totalInvestmentK: totalInvestment / 1000,
        revenuePerAEM: revenuePerAE,
        formula: `Investment = (${aesNeeded} AE × $${avgCostPerAE / 1000}K) + (${sasNeeded} SA × $${avgCostPerSA / 1000}K) + (${bdrsNeeded} BDR × $${avgCostPerBDR / 1000}K) = $${(totalInvestment / 1000).toFixed(0)}K`,
      };

      const outreachPlaybook = {
        existingCustomer: {
          label: "Expand Track (Existing Customers)",
          targetCount: scoredProspects.filter(p => p.nttCustomer === "Existing Customer").length,
          steps: [
            { step: 1, name: "Account Health Review", week: "Week 1", duration: "3 days", channel: "Internal", action: "Review AMS contract status, current services, satisfaction scores, open tickets. Identify whitespace opportunities.", owner: "Account Executive" },
            { step: 2, name: "Executive Alignment", week: "Week 2", duration: "1 week", channel: "Email + LinkedIn", action: "Personalized outreach to CIO/CTO referencing current engagement. Share SAP roadmap insights and ECC timeline impact.", owner: "Account Executive" },
            { step: 3, name: "Value Discovery Workshop", week: "Week 3-4", duration: "2 hours", channel: "On-site / Virtual", action: "Conduct SAP landscape assessment. Map current state vs S/4HANA target state. Identify quick wins and transformation priorities.", owner: "Solution Architect + AE" },
            { step: 4, name: "Solution Blueprint", week: "Week 5-6", duration: "1 week", channel: "On-site Presentation", action: "Present tailored transformation roadmap: migration path, RISE benefits, BTP extensions, timeline, and investment model.", owner: "Solution Architect" },
            { step: 5, name: "Commercial Proposal", week: "Week 7-8", duration: "1 week", channel: "Formal Proposal", action: "Deliver commercial proposal with phased approach, ROI model, risk mitigation, and reference customers.", owner: "Account Executive + Deal Desk" },
            { step: 6, name: "Negotiation & Close", week: "Week 9-12", duration: "4 weeks", channel: "Direct", action: "Executive sponsorship activation. Navigate procurement. Finalize SOW, pricing, and contract terms.", owner: "Account Executive + Leadership" },
          ],
        },
        netNew: {
          label: "Acquire Track (Net New Names)",
          targetCount: scoredProspects.filter(p => p.nttCustomer === "Net New Name").length,
          steps: [
            { step: 1, name: "Target Research & Qualification", week: "Week 1-2", duration: "1 week", channel: "Research + Intent Data", action: "Validate SAP landscape, identify decision-makers (CIO, VP IT, SAP CoE Lead). Check ECC version, cloud readiness, recent SAP announcements.", owner: "BDR" },
            { step: 2, name: "Multi-Touch Outreach", week: "Week 3-5", duration: "3 weeks", channel: "Email + LinkedIn + Phone", action: "3-touch sequence: (1) Industry-specific SAP insight email, (2) LinkedIn connection + ECC deadline content, (3) Phone call with migration assessment offer.", owner: "BDR" },
            { step: 3, name: "Discovery Meeting", week: "Week 6-7", duration: "1 hour", channel: "Virtual / On-site", action: "Understand current SAP landscape, pain points, transformation timeline, budget cycle. Qualify against MEDDPICC criteria.", owner: "AE + BDR" },
            { step: 4, name: "Technical Deep-Dive", week: "Week 8-10", duration: "Half day", channel: "Workshop (On-site preferred)", action: "SAP landscape assessment, migration complexity analysis, RISE vs on-premise comparison. Demo NTT DATA accelerators and tools.", owner: "Solution Architect + AE" },
            { step: 5, name: "Business Case & Proposal", week: "Week 11-14", duration: "2 weeks", channel: "Formal Proposal", action: "Build business case with TCO comparison, timeline, risk analysis. Include NTT DATA references from same industry/country.", owner: "AE + Solution Architect" },
            { step: 6, name: "Stakeholder Alignment & Close", week: "Week 15-20", duration: "5 weeks", channel: "Direct + Executive Sponsor", action: "Multi-stakeholder alignment (IT, Finance, Business). Executive sponsor engagement. Contract negotiation and close.", owner: "AE + Leadership" },
          ],
        },
      };

      const blendedWinRate = Math.round(expectedRevenueY1 / Math.max(totalPipeline, 0.1) * 100 * 10) / 10;

      const nonT1PipeM = t2PipeM + t3PipeM + amsUpsellPipelineM;
      const t1PenRates = [0.15, 0.25, 0.35];
      const fyPipelines = t1PenRates.map((pen, i) => {
        const growthFactor = [1.0, 1.15, 1.3][i];
        const t1Pipe = Math.round(tier1.length * pen) * 10;
        return Math.round((t1Pipe + nonT1PipeM * growthFactor) * 10) / 10;
      });

      const fyYears = [
        { label: "FY26", period: "Apr '26 – Mar '27", pipelineM: fyPipelines[0], winRatePct: blendedWinRate, investmentMultiplier: 1.0, headcountMultiplier: 1.0, marketM: 447.9, theme: "Launch & Prove", t1Pen: 15 },
        { label: "FY27", period: "Apr '27 – Mar '28", pipelineM: fyPipelines[1], winRatePct: 38, investmentMultiplier: 1.15, headcountMultiplier: 1.25, marketM: 487, theme: "Scale & Grow", t1Pen: 25 },
        { label: "FY28", period: "Apr '28 – Mar '29", pipelineM: fyPipelines[2], winRatePct: 42, investmentMultiplier: 1.25, headcountMultiplier: 1.4, marketM: 530, theme: "Dominate & Expand", t1Pen: 35 },
      ];

      const fyKeyActivities: Record<string, string[][]> = {
        "FY26": [
          ["Launch Tier 1 account plans", "AMS base activation", "SAP co-sell alignment", "Hire & onboard team"],
          ["Migration assessment campaigns", "Industry event presence", "Tier 2 outreach launch", "First Tier 1 deals close"],
          ["Scale proven plays across countries", "Tier 3 digital campaigns", "Partner co-sell deals progress", "Pipeline reviews & acceleration"],
          ["Year-end deal acceleration", "ECC urgency messaging peak", "Contract renewals & expansions", "FY27 planning with pipeline carry"],
        ],
        "FY27": [
          ["Expand Tier 1 account coverage", "Partner channel launch", "New industry vertical entry", "AMS-to-transform conversions"],
          ["Regional SAP events sponsorship", "Cross-sell analytics & BTP", "RISE conversion campaigns", "Tier 2 deal acceleration"],
          ["ECC deadline countdown campaigns", "Reference customer program", "Strategic alliance deals close", "Managed services expansion"],
          ["Pre-ECC-deadline acceleration", "Multi-year deal structuring", "FY28 market expansion planning", "Recurring revenue base building"],
        ],
        "FY28": [
          ["Post-ECC migration wave capture", "Enterprise BTP platform deals", "New logo acquisition at scale", "AI & Joule solution launches"],
          ["Post-migration optimization services", "Hyperscaler partnership expansion", "Industry cloud adoption push", "Customer success program scale"],
          ["Recurring revenue acceleration", "Next-gen SAP services launch", "Strategic M&A integration support", "Market leadership positioning"],
          ["Portfolio-wide renewals & expansion", "Innovation lab partnerships", "3-year strategy refresh", "FY29 growth targets setting"],
        ],
      };

      const fyFocus: Record<string, string[]> = {
        "FY26": ["Foundation & Quick Wins", "Acceleration", "Scale & Convert", "Close & Renew"],
        "FY27": ["Expand & Deepen", "Partner Activation", "ECC Urgency Wave", "Pre-Deadline Push"],
        "FY28": ["Post-ECC Capture", "Optimize & Upsell", "Recurring Revenue", "Market Leadership"],
      };

      const qPcts = [0.15, 0.25, 0.30, 0.30];

      const annualSummary: any[] = [];
      const quarterlyWaterfall: any[] = [];
      let cumulativePipeline = 0;
      let cumulativeRevenue = 0;

      fyYears.forEach((fy) => {
        const fyPipeline = fy.pipelineM;
        const fyRevenue = Math.round(fyPipeline * fy.winRatePct / 100 * 10) / 10;
        const fyHeadcount = Math.round(totalHeadcount * fy.headcountMultiplier);
        const fyInvestmentK = Math.round(totalInvestment / 1000 * fy.investmentMultiplier);
        const fyMarketCapture = Math.round(fyRevenue / fy.marketM * 100 * 10) / 10;

        annualSummary.push({
          year: fy.label,
          period: fy.period,
          theme: fy.theme,
          pipelineM: fyPipeline,
          revenueM: fyRevenue,
          winRatePct: fy.winRatePct,
          headcount: fyHeadcount,
          investmentK: fyInvestmentK,
          marketM: fy.marketM,
          marketCapturePct: fyMarketCapture,
          t1PenetrationPct: fy.t1Pen,
          pipelineGrowth: fy.label !== "FY26" ? `${Math.round((fyPipeline / fyPipelines[0] - 1) * 100)}% vs FY26 (T1 pen: ${fy.t1Pen}%)` : "Baseline (T1 pen: 15%)",
        });

        const fActivities = fyKeyActivities[fy.label] || fyKeyActivities["FY26"];
        const fFocus = fyFocus[fy.label] || fyFocus["FY26"];
        let fyQPipeSum = 0;
        let fyQRevSum = 0;

        qPcts.forEach((pct, qi) => {
          const isLast = qi === 3;
          const qPipe = isLast
            ? Math.round((fyPipeline - fyQPipeSum) * 10) / 10
            : Math.round(fyPipeline * pct * 10) / 10;
          const qRev = isLast
            ? Math.round((fyRevenue - fyQRevSum) * 10) / 10
            : Math.round(fyRevenue * pct * 10) / 10;
          fyQPipeSum += qPipe;
          fyQRevSum += qRev;
          cumulativePipeline = Math.round((cumulativePipeline + qPipe) * 10) / 10;
          cumulativeRevenue = Math.round((cumulativeRevenue + qRev) * 10) / 10;

          quarterlyWaterfall.push({
            quarter: `Q${qi + 1} ${fy.label}`,
            fiscalYear: fy.label,
            focus: fFocus[qi],
            pipelineTargetM: qPipe,
            cumulativePipelineM: cumulativePipeline,
            expectedCloseM: qRev,
            cumulativeRevenueM: cumulativeRevenue,
            keyActivities: fActivities[qi],
          });
        });
      });

      const totalPipeline3Y = annualSummary.reduce((s: number, a: any) => s + a.pipelineM, 0);
      const totalRevenue3Y = annualSummary.reduce((s: number, a: any) => s + a.revenueM, 0);
      const totalInvestment3YK = annualSummary.reduce((s: number, a: any) => s + a.investmentK, 0);

      const roi = {
        totalInvestmentK: totalInvestment / 1000,
        totalPipelineM: totalPipeline,
        expectedRevenueY1M: expectedRevenueY1,
        roiPct: Math.round((expectedRevenueY1 * 1e6 / totalInvestment - 1) * 100),
        pipelineToInvestmentRatio: Math.round(totalPipeline * 1e6 / totalInvestment * 10) / 10,
        revenuePerHeadK: Math.round(expectedRevenueY1 * 1e6 / totalHeadcount / 1000),
        influenceableMarketM: 447.9,
        marketCaptureTargetPct: Math.round(expectedRevenueY1 / 447.9 * 100 * 10) / 10,
        threeYear: {
          totalPipelineM: Math.round(totalPipeline3Y * 10) / 10,
          totalRevenueM: Math.round(totalRevenue3Y * 10) / 10,
          totalInvestmentK: totalInvestment3YK,
          roiPct: Math.round((totalRevenue3Y * 1e6 / (totalInvestment3YK * 1000) - 1) * 100),
          pipelineToInvestmentRatio: Math.round(totalPipeline3Y * 1e6 / (totalInvestment3YK * 1000) * 10) / 10,
          revenuePerHeadK: Math.round(totalRevenue3Y * 1e6 / Math.round(totalHeadcount * 1.4) / 1000),
          marketCaptureFY28Pct: annualSummary[2]?.marketCapturePct || 0,
        },
        formula: `Y1 ROI = (revenue[$${expectedRevenueY1}M] / investment[$${(totalInvestment / 1000).toFixed(0)}K] - 1) × 100 = ${Math.round((expectedRevenueY1 * 1e6 / totalInvestment - 1) * 100)}% | 3Y ROI = ($${Math.round(totalRevenue3Y * 10) / 10}M / $${(totalInvestment3YK / 1000).toFixed(1)}M - 1) × 100 = ${Math.round((totalRevenue3Y * 1e6 / (totalInvestment3YK * 1000) - 1) * 100)}%`,
      };

      const auditSummary = {
        scoringFormula: {
          description: "Composite score = Migration Target(+30) + Managed Services(+18) + SAP IB(+15) + NTT Customer(+12) + Revenue(0-15 log scale) + Industry(0-7) + Country(0-3). Max theoretical = 82.",
          components: [
            { name: "Migration Target", weight: 30, condition: "Migration Target vs Managed Services Potential = 'Migration Target'" },
            { name: "Managed Services", weight: 18, condition: "Migration Target vs Managed Services Potential = 'Managed Services Potential'" },
            { name: "SAP Install Base", weight: 15, condition: "SAP Install Base = Yes" },
            { name: "NTT Customer", weight: 12, condition: "NTT DATA existing customer" },
            { name: "Revenue", weight: "0-15", condition: "log10(revenue) / log10(400B) × 15, capped at 15" },
            { name: "Industry", weight: "0-7", condition: "Industry priority mapping (Mining/Energy=7, BFSI/Mfg=6, CPG=5, etc.)" },
            { name: "Country", weight: "0-3", condition: "Indonesia=3, AU/NZ=2, Malaysia=2, Singapore=1" },
          ],
          tierThresholds: {
            strategic: "Score ≥ 67 OR Singapore source file Tier 1",
            growth: "Score 47–66 OR Singapore source file Tier 2",
            nurture: "Score < 47 OR Singapore source file Tier 3",
          },
        },
        tierAssignment: {
          singapore: {
            method: "Source file (NTT Urgency column)",
            note: "Singapore tiers come directly from the NTT Urgency field in the source Excel file. Computed scores shown for audit only.",
            distribution: {
              strategic: tier1.filter(p => p.country === "Singapore").length,
              growth: tier2.filter(p => p.country === "Singapore").length,
              nurture: tier3.filter(p => p.country === "Singapore").length,
            },
          },
          indonesia: {
            method: "Computed score formula",
            distribution: {
              strategic: tier1.filter(p => p.country === "Indonesia").length,
              growth: tier2.filter(p => p.country === "Indonesia").length,
              nurture: tier3.filter(p => p.country === "Indonesia").length,
            },
          },
          malaysia: {
            method: "Computed score formula",
            distribution: {
              strategic: tier1.filter(p => p.country === "Malaysia").length,
              growth: tier2.filter(p => p.country === "Malaysia").length,
              nurture: tier3.filter(p => p.country === "Malaysia").length,
            },
          },
          "australia_nz": {
            method: "Computed score formula",
            distribution: {
              strategic: tier1.filter(p => p.country === "Australia/NZ").length,
              growth: tier2.filter(p => p.country === "Australia/NZ").length,
              nurture: tier3.filter(p => p.country === "Australia/NZ").length,
            },
          },
        },
        pipelineFormulas: {
          tier1: `${tier1.length} accounts × 15% Y1 penetration = ${t1ActiveY1} active × $10M avg deal = $${t1Y1PipelineM}M pipeline (35% win rate → $${(t1Y1PipelineM * 0.35).toFixed(1)}M revenue). Full potential: $${(tier1.length * 10).toFixed(0)}M`,
          tier2: `${tier2.length} accounts × $350K avg deal = $${t2PipeM.toFixed(1)}M pipeline (25% win rate → $${(t2PipeM * 0.25).toFixed(1)}M revenue)`,
          tier3: `${tier3.length} accounts × $125K avg deal = $${t3PipeM.toFixed(1)}M pipeline (15% win rate → $${(t3PipeM * 0.15).toFixed(1)}M revenue)`,
          ams: `${amsInScope.length} accounts × $250K avg upsell = $${amsUpsellPipelineM}M pipeline (45% win rate → $${amsExpectedRevenueM}M revenue)`,
          total: `Total Y1 Pipeline = $${totalPipeline}M → Expected Revenue = $${expectedRevenueY1}M`,
          penetrationModel: `T1 penetration rates: FY26=15% (${t1ActiveY1} accounts), FY27=25% (${Math.round(tier1.length * 0.25)} accounts), FY28=35% (${Math.round(tier1.length * 0.35)} accounts). Pipeline capped below $447.9M influenceable market.`,
        },
        dataIntegrity: {
          totalParsedProspects: prospects.length,
          afterCompetitorExclusion: filteredProspects.length,
          competitorsExcluded: prospects.length - filteredProspects.length,
          sourceTierAccounts: filteredProspects.filter(p => p.sourceTier).length,
          computedTierAccounts: filteredProspects.filter(p => !p.sourceTier).length,
        },
      };

      const winLossRecords = getWinLossData();
      const totalLossTCVK = winLossRecords.reduce((s, r) => s + (isNaN(r.tcvK) ? 0 : r.tcvK), 0);

      const lossCategoryMap: Record<string, { count: number; tcvK: number }> = {};
      const countryLossMap: Record<string, { count: number; tcvK: number }> = {};
      const lobLossMap: Record<string, { count: number; tcvK: number }> = {};
      const monthLossMap: Record<string, number> = {};
      let predictableYes = 0, predictableNo = 0, predictableUnknown = 0;

      for (const r of winLossRecords) {
        const cat = r.lossCategory || "Unknown";
        if (!lossCategoryMap[cat]) lossCategoryMap[cat] = { count: 0, tcvK: 0 };
        lossCategoryMap[cat].count++;
        lossCategoryMap[cat].tcvK += isNaN(r.tcvK) ? 0 : r.tcvK;

        if (!countryLossMap[r.country]) countryLossMap[r.country] = { count: 0, tcvK: 0 };
        countryLossMap[r.country].count++;
        countryLossMap[r.country].tcvK += isNaN(r.tcvK) ? 0 : r.tcvK;

        const lob = r.productCategory || "Other";
        if (!lobLossMap[lob]) lobLossMap[lob] = { count: 0, tcvK: 0 };
        lobLossMap[lob].count++;
        lobLossMap[lob].tcvK += isNaN(r.tcvK) ? 0 : r.tcvK;

        if (r.month && r.month !== "Unknown") {
          monthLossMap[r.month] = (monthLossMap[r.month] || 0) + 1;
        }

        const pred = (r.predictable || "").toLowerCase().trim();
        if (pred === "yes" || pred === "partially predictable" || pred.startsWith("yes")) predictableYes++;
        else if (pred === "no" || pred === "nope" || pred.startsWith("no")) predictableNo++;
        else predictableUnknown++;
      }

      const lossCategories = Object.entries(lossCategoryMap)
        .map(([category, { count, tcvK }]) => ({
          category,
          count,
          tcvK: Math.round(tcvK),
          pct: Math.round((count / Math.max(winLossRecords.length, 1)) * 100),
        }))
        .sort((a, b) => b.count - a.count);

      const countryLosses = Object.entries(countryLossMap)
        .map(([country, { count, tcvK }]) => ({
          country,
          count,
          tcvM: Math.round(tcvK / 100) / 10,
        }))
        .sort((a, b) => b.count - a.count);

      const lobLosses = Object.entries(lobLossMap)
        .map(([lob, { count, tcvK }]) => ({
          lob,
          count,
          tcvM: Math.round(tcvK / 100) / 10,
          pct: Math.round((count / Math.max(winLossRecords.length, 1)) * 100),
        }))
        .sort((a, b) => b.count - a.count);

      const postLossTargets = winLossRecords
        .filter(r => {
          const pl = (r.postLossOpportunity || "").toLowerCase();
          const name = (r.accountName || "").toLowerCase();
          return pl.length > 5 && pl !== "n/a" && pl !== "unknown" && !pl.includes("no.") && pl !== "no" && !name.includes("ntt");
        })
        .reduce((acc, r) => {
          const existing = acc.find(a => a.accountName === r.accountName);
          if (!existing) {
            acc.push({
              accountName: r.accountName,
              country: r.country,
              postLossOpportunity: r.postLossOpportunity,
              originalLOB: r.productCategory,
              tcvK: Math.round(isNaN(r.tcvK) ? 0 : r.tcvK),
            });
          }
          return acc;
        }, [] as Array<{ accountName: string; country: string; postLossOpportunity: string; originalLOB: string; tcvK: number }>)
        .slice(0, 15);

      const pricingLossPct = lossCategories.find(c => c.category === "Pricing")?.pct || 0;
      const capabilityLossPct = lossCategories.find(c => c.category === "Capability")?.pct || 0;
      const relationshipLossPct = lossCategories.find(c => c.category === "Relationships")?.pct || 0;

      const gtmImplications: string[] = [];
      if (pricingLossPct >= 15) {
        gtmImplications.push(`Pricing is the #1 loss driver (${pricingLossPct}%) → Lead with offshore cost advantage (30-40% savings) in Tier 1 proposals; bundle AMS for total-cost-of-ownership value story`);
      }
      if (capabilityLossPct >= 8) {
        gtmImplications.push(`Capability gaps caused ${capabilityLossPct}% of losses → Invest in local S/4HANA Public Cloud references; build pre-sales accelerators with industry-specific demos`);
      }
      if (relationshipLossPct >= 5) {
        gtmImplications.push(`Relationship-driven losses (${relationshipLossPct}%) → Assign dedicated AEs to top strategic accounts earlier; run quarterly executive engagement cadence`);
      }
      if (predictableYes > predictableNo) {
        const predictablePct = Math.round((predictableYes / Math.max(predictableYes + predictableNo, 1)) * 100);
        gtmImplications.push(`${predictablePct}% of losses were predictable → Implement deal qualification framework with mandatory go/no-go at discovery stage to reduce resource waste`);
      }
      if (postLossTargets.length > 0) {
        gtmImplications.push(`${postLossTargets.length} lost accounts flagged for AMS/BTP/Data re-engagement — add to nurture campaigns for Q2-Q3 recovery pipeline`);
      }

      const monthOrder = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
      const monthlyTrend = monthOrder
        .filter(m => monthLossMap[m])
        .map(m => ({ month: m, losses: monthLossMap[m] || 0 }));

      const winLossAnalysis = {
        totalLosses: winLossRecords.length,
        totalTCVM: Math.round(totalLossTCVK / 100) / 10,
        dateRange: "April 2025 – February 2026",
        countriesAnalyzed: countryLosses.map(c => c.country),
        lossCategories,
        countryLosses,
        lobLosses,
        predictability: {
          predictable: predictableYes,
          notPredictable: predictableNo,
          unknown: predictableUnknown,
          predictablePct: Math.round((predictableYes / Math.max(predictableYes + predictableNo, 1)) * 100),
        },
        postLossTargets,
        monthlyTrend,
        gtmImplications,
      };

      res.json({
        tiers: tierData,
        amsUpsell,
        countryPlays: countryGTMPlays,
        salesEffort,
        outreachPlaybook,
        annualSummary,
        quarterlyWaterfall,
        roi,
        auditSummary,
        winLossAnalysis,
        summary: {
          totalProspectAccounts: totalProspectAccounts,
          totalAmsAccounts: amsUpsell.totalAccounts,
          totalAccounts,
          totalPipelineM: totalPipeline,
          prospectPipelineM: prospectPipeline,
          amsPipelineM: amsUpsellPipelineM,
          expectedRevenueY1M: expectedRevenueY1,
          influenceableMarketM: 447.9,
          blendedWinRatePct: blendedWinRate,
          totalHeadcount,
          totalInvestmentK: totalInvestment / 1000,
          competitorsExcluded: prospects.length - filteredProspects.length,
          threeYearPipelineM: Math.round(totalPipeline3Y * 10) / 10,
          threeYearRevenueM: Math.round(totalRevenue3Y * 10) / 10,
        },
        metadata: {
          generatedAt: new Date().toISOString(),
          dataSource: `Real prospect data (${totalProspectAccounts} SAP LE accounts + ${amsUpsell.totalAccounts} AMS upsell targets, ${prospects.length - filteredProspects.length} competitors excluded) + ${winLossRecords.length} win/loss records + market research estimates`,
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/market-analysis/strategic", (_req, res) => {
    try {
      const prospects = getProspects();
      const customers = getCustomers();
      const ams = getAMSCustomers();

      const countryMarketData: Record<string, { marketSizeM: number; cagr: number; sapCustomers: string; keyDeals: string; sapExpansion: string }> = {
        "Singapore": {
          marketSizeM: 493,
          cagr: 9.5,
          sapCustomers: "~1,200 enterprise SAP customers",
          keyDeals: "Regional HQs of MNCs, financial services, government",
          sapExpansion: "S/4HANA Cloud already live; RISE adoption accelerating",
        },
        "Malaysia": {
          marketSizeM: 350,
          cagr: 10.0,
          sapCustomers: "~800 enterprise SAP customers",
          keyDeals: "Manufacturing, palm oil, banking, government modernization",
          sapExpansion: "S/4HANA Cloud expanding 2025; strong manufacturing demand",
        },
        "Indonesia": {
          marketSizeM: 575,
          cagr: 11.0,
          sapCustomers: "~1,500 enterprise SAP customers",
          keyDeals: "Tigaraksa Satria, Pelindo Group, Bank Danamon, telcos",
          sapExpansion: "S/4HANA Cloud expanding 2025; largest SEA economy",
        },
        "Australia/NZ": {
          marketSizeM: 1200,
          cagr: 8.2,
          sapCustomers: "~3,000 enterprise SAP customers",
          keyDeals: "Powerlink Queensland, Auckland Council, BHP, mining/resources",
          sapExpansion: "Mature market; RISE with SAP deployments accelerating",
        },
      };

      const demandAreas = [
        {
          area: "S/4HANA Migration",
          sapDirection: "ECC end-of-support Dec 2027; extended to 2030 for premium; transition option 2031-2033 for RISE commitments by 2025",
          marketGrowthPct: 25.9,
          urgency: "Critical",
          customerNeed: "Fast, low-risk migration paths — selective data transition preferred over rip-and-replace. 52% of APAC enterprises started in 2024.",
          relevantIndustries: ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Automotive", "Pharma / Lifesciences", "Pharma/Healthcare", "Tech/Telco/Media", "Public Sector", "Others", "Banking", "Electronics", "Manufacturing", "Logistics & Transportation", "Professional Services", "Energy & Utility"],
          nttServiceMap: "S/4HANA Transformation",
        },
        {
          area: "RISE with SAP / Cloud ERP",
          sapDirection: "Rebranded as SAP Cloud ERP Private Edition; modular SKU; 1:1 pricing for Dec 2025 signups; bundles BTP credits, Signavio, migration tools",
          marketGrowthPct: 15.0,
          urgency: "High",
          customerNeed: "Single contract, CAPEX to OPEX shift, phased transformation. 69% of new APAC projects on cloud.",
          relevantIndustries: ["Discrete Manufacturing", "Energy & Utilities", "CPG", "Tech/Telco/Media", "BFSI", "Retail/Wholesale", "Retail / Wholesale", "Retail"],
          nttServiceMap: "RISE with SAP / Cloud",
        },
        {
          area: "Clean Core & BTP Extensions",
          sapDirection: "Minimize custom code in core ERP; move extensions to BTP side-by-side apps; quarterly cloud innovation cycles",
          marketGrowthPct: 18.0,
          urgency: "High",
          customerNeed: "BTP usage now assumed by default. Cost control and governance are top concerns. Partners must explain consumption models.",
          relevantIndustries: ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG"],
          nttServiceMap: "SAP BTP & Integration",
        },
        {
          area: "AI-First (SAP Joule & GenAI)",
          sapDirection: "AI shifting from Q&A assistants to autonomous agents in 2026; Joule embedded across S/4HANA, SuccessFactors, BTP; AI Core + HANA Vector Engine",
          marketGrowthPct: 36.9,
          urgency: "High",
          customerNeed: "Customers asking: what should we fix during migration so AI works later? Want AI baked into daily ops, not add-ons.",
          relevantIndustries: ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG", "Energy & Utilities", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Banking"],
          nttServiceMap: "Data & Analytics",
        },
        {
          area: "Unified Data & Analytics",
          sapDirection: "SAP Business Data Cloud + Microsoft Fabric zero-copy integration; SAP Datasphere mirroring; cross-platform analytics",
          marketGrowthPct: 14.0,
          urgency: "Medium",
          customerNeed: "80% of enterprise data is unstructured. Customers want unified SAP + non-SAP data for AI and real-time insights.",
          relevantIndustries: ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Mining", "Retail/Wholesale", "Retail / Wholesale"],
          nttServiceMap: "Microsoft Fabric & Data Platform",
        },
        {
          area: "Industry Cloud Solutions",
          sapDirection: "Vertical-specific SaaS solutions; industry editions for manufacturing, banking, pharma, healthcare, energy",
          marketGrowthPct: 12.0,
          urgency: "Medium",
          customerNeed: "Customers want pre-built industry processes, not generic horizontal capability. Speed to value over customization.",
          relevantIndustries: ["Discrete Manufacturing", "CPG", "BFSI", "Pharma / Lifesciences", "Pharma/Healthcare", "Energy & Utilities", "Energy & Utility", "Mining"],
          nttServiceMap: "S/4HANA Transformation",
        },
        {
          area: "Sustainability & ESG Reporting",
          sapDirection: "SAP Sustainability Control Tower; Green Ledger; CSRD/ESRS compliance automation; carbon accounting",
          marketGrowthPct: 20.0,
          urgency: "Medium",
          customerNeed: "Compliance-driven: EU CSRD effective 2024, APAC regulators following. ESG data integration with financials.",
          relevantIndustries: ["Energy & Utilities", "Energy & Utility", "Mining", "Discrete Manufacturing", "CPG", "Public Sector"],
          nttServiceMap: "Sustainability Solutions",
        },
        {
          area: "Application Management & Optimization",
          sapDirection: "Continuous optimization post-migration; managed services for hybrid landscapes; AIOps and proactive monitoring",
          marketGrowthPct: 8.0,
          urgency: "Ongoing",
          customerNeed: "Post-migration support is 20-30% of total SAP spend. Customers want proactive optimization, not just break-fix.",
          relevantIndustries: ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining"],
          nttServiceMap: "Application Management Services",
        },
      ];

      const scoredDemandAreas = demandAreas.map(da => {
        const matchingProspects = prospects.filter(p => {
          const ind = p.broaderIndustry || p.industry;
          return da.relevantIndustries.includes(ind);
        });
        const migrationRelevant = matchingProspects.filter(p => p.migrationTarget === "Migration Target").length;
        const nttCustomerRelevant = matchingProspects.filter(p => p.nttCustomer === "Existing Customer").length;

        const demandIntensity = Math.round(
          (matchingProspects.length / Math.max(prospects.length, 1)) * 100 * 0.3 +
          (migrationRelevant / Math.max(matchingProspects.length, 1)) * 100 * 0.3 +
          Math.min(da.marketGrowthPct / 40 * 100, 100) * 0.2 +
          (da.urgency === "Critical" ? 100 : da.urgency === "High" ? 75 : da.urgency === "Medium" ? 50 : 30) * 0.2
        );

        return {
          ...da,
          matchingProspects: matchingProspects.length,
          migrationRelevant,
          nttCustomerRelevant,
          demandIntensity: Math.min(demandIntensity, 100),
          formula: `Demand = (prospects[${matchingProspects.length}]/${prospects.length} × 0.3) + (migRate[${migrationRelevant}/${matchingProspects.length}] × 0.3) + (growth[${da.marketGrowthPct}%/40] × 0.2) + (urgency[${da.urgency}] × 0.2) = ${Math.min(demandIntensity, 100)}/100`,
        };
      }).sort((a, b) => b.demandIntensity - a.demandIntensity);

      const csiEndpoint = `/api/capabilities/analysis`;
      let serviceScores: Record<string, number> = {};
      try {
        const capAnalysis = (() => {
          const p = getProspects();
          const c = getCustomers();
          const a = getAMSCustomers();
          const industryMap: Record<string, string[]> = {
            "S/4HANA Transformation": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Automotive", "Pharma / Lifesciences", "Pharma/Healthcare", "Tech/Telco/Media", "Public Sector", "Others", "Banking", "Electronics", "Manufacturing", "Logistics & Transportation", "Professional Services", "Energy & Utility"],
            "RISE with SAP / Cloud": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "Tech/Telco/Media", "BFSI", "Retail/Wholesale", "Retail / Wholesale", "Retail"],
            "Application Management Services": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining"],
            "SAP BTP & Integration": ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG"],
            "SuccessFactors / HCM": ["BFSI", "Public Sector", "Discrete Manufacturing", "Energy & Utilities", "CPG"],
            "Customer Experience / CX": ["Retail/Wholesale", "Retail / Wholesale", "Retail", "CPG", "BFSI", "Tech/Telco/Media"],
            "Data & Analytics": ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Mining"],
            "Digital Supply Chain": ["Discrete Manufacturing", "CPG", "Automotive", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Mining"],
            "Sustainability Solutions": ["Energy & Utilities", "Energy & Utility", "Mining", "Discrete Manufacturing", "CPG", "Public Sector"],
            "Microsoft Fabric & Data Platform": ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Retail/Wholesale", "Retail / Wholesale"],
          };
          const amsServiceWeights: Record<string, number> = {
            "S/4HANA Transformation": 0.8, "RISE with SAP / Cloud": 0.6,
            "Application Management Services": 1.0, "SAP BTP & Integration": 0.3,
            "SuccessFactors / HCM": 0.2, "Customer Experience / CX": 0.2,
            "Data & Analytics": 0.4, "Digital Supply Chain": 0.5,
            "Sustainability Solutions": 0.15, "Microsoft Fabric & Data Platform": 0.35,
          };
          const amsCountriesInScope = ["Singapore", "Malaysia", "Indonesia", "Australia"];
          const amsInScope = a.filter(x => x.category === "Matched" && amsCountriesInScope.includes(x.country));

          const scores: Record<string, number> = {};
          Object.entries(industryMap).forEach(([service, relIndustries]) => {
            const marketDemand = p.filter(pr => relIndustries.includes(pr.broaderIndustry || pr.industry)).length;
            const existingBase = c.filter(cu => relIndustries.some(ri => cu.industryGroup.toLowerCase().includes(ri.toLowerCase().split(" ")[0]))).length;
            const sw = amsServiceWeights[service] || 0.3;
            const amsPresence = Math.round(amsInScope.length * sw);
            const normD = (marketDemand / Math.max(p.length, 1)) * 100;
            const normB = (existingBase / Math.max(c.length, 1)) * 100;
            const normA = (amsPresence / Math.max(a.length, 1)) * 100;
            scores[service] = Math.min(Math.round((normD * 0.4) + (normB * 0.3) + (normA * 0.3)), 100);
          });
          return scores;
        })();
        serviceScores = capAnalysis;
      } catch {}

      const demandMapping = scoredDemandAreas.map(da => {
        const nttScore = serviceScores[da.nttServiceMap] || 0;
        const opportunityGap = da.demandIntensity - nttScore;
        let alignment: string;
        if (nttScore >= 50) alignment = "Strong";
        else if (nttScore >= 30) alignment = "Moderate";
        else alignment = "Developing";

        return {
          area: da.area,
          demandIntensity: da.demandIntensity,
          nttServiceMap: da.nttServiceMap,
          nttCapabilityScore: nttScore,
          alignment,
          opportunityGap,
          action: opportunityGap > 30 ? "Invest Heavily" :
            opportunityGap > 15 ? "Accelerate" :
            opportunityGap > 0 ? "Maintain & Grow" : "Leverage Leadership",
          formula: `Gap = demand[${da.demandIntensity}] - capability[${nttScore}] = ${opportunityGap}`,
        };
      }).sort((a, b) => b.opportunityGap - a.opportunityGap);

      const countryProspects = new Map<string, { total: number; migration: number; nttCustomer: number }>();
      prospects.forEach(p => {
        const entry = countryProspects.get(p.country) || { total: 0, migration: 0, nttCustomer: 0 };
        entry.total++;
        if (p.migrationTarget === "Migration Target") entry.migration++;
        if (p.nttCustomer === "Existing Customer") entry.nttCustomer++;
        countryProspects.set(p.country, entry);
      });

      const countryAMS = new Map<string, { count: number; value: number }>();
      ams.forEach(a => {
        const c = a.country === "Australia" ? "Australia/NZ" : a.country;
        const entry = countryAMS.get(c) || { count: 0, value: 0 };
        entry.count++;
        entry.value += a.amsContractValue;
        countryAMS.set(c, entry);
      });

      const countryMarketSizing = Object.entries(countryMarketData).map(([country, market]) => {
        const cp = countryProspects.get(country) || { total: 0, migration: 0, nttCustomer: 0 };
        const ca = countryAMS.get(country) || { count: 0, value: 0 };

        const totalSAPCustomersEst = parseInt(market.sapCustomers.replace(/[^0-9]/g, "")) || 1000;
        const prospectPenetration = Math.min(cp.total / totalSAPCustomersEst, 1);
        const customerPenetration = Math.min(cp.nttCustomer / Math.max(cp.total, 1), 1);
        const amsPenetration = Math.min(ca.count / totalSAPCustomersEst, 1);

        const competitorsInCountry = country === "Australia/NZ" ? 5 : country === "Singapore" ? 4 : country === "Indonesia" ? 3 : 4;
        const competitiveScore = Math.min((6 - competitorsInCountry) / 6, 1);

        const captureRate = (prospectPenetration * 0.3) + (customerPenetration * 0.3) + (amsPenetration * 0.2) + (competitiveScore * 0.2);
        const captureRatePct = Math.round(captureRate * 100 * 10) / 10;

        const market2025 = market.marketSizeM;
        const market2026 = Math.round(market2025 * (1 + market.cagr / 100));
        const market2027 = Math.round(market2026 * (1 + market.cagr / 100));

        const influenceable2025 = Math.round(market2025 * captureRate * 10) / 10;
        const influenceable2026 = Math.round(market2026 * captureRate * 10) / 10;
        const influenceable2027 = Math.round(market2027 * captureRate * 10) / 10;

        return {
          country,
          marketSizeM2025: market2025,
          marketSizeM2026: market2026,
          marketSizeM2027: market2027,
          cagr: market.cagr,
          sapCustomers: market.sapCustomers,
          keyDeals: market.keyDeals,
          sapExpansion: market.sapExpansion,
          nttProspects: cp.total,
          nttMigrationTargets: cp.migration,
          nttExistingCustomers: cp.nttCustomer,
          amsAccounts: ca.count,
          amsContractValue: ca.value,
          captureRatePct,
          influenceableM2025: influenceable2025,
          influenceableM2026: influenceable2026,
          influenceableM2027: influenceable2027,
          formula: `Capture = (prospectPen[${cp.total}/${totalSAPCustomersEst}=${(prospectPenetration * 100).toFixed(1)}%] × 0.3) + (custPen[${cp.nttCustomer}/${cp.total}=${(customerPenetration * 100).toFixed(1)}%] × 0.3) + (amsPen[${ca.count}/${totalSAPCustomersEst}=${(amsPenetration * 100).toFixed(1)}%] × 0.2) + (compScore[(6-${competitorsInCountry})/6=${(competitiveScore * 100).toFixed(0)}%] × 0.2) = ${captureRatePct}% → $${influenceable2025.toFixed(1)}M of $${market2025}M (2025)`,
        };
      }).sort((a, b) => b.influenceableM2025 - a.influenceableM2025);

      const totalMarket2025 = countryMarketSizing.reduce((s, c) => s + c.marketSizeM2025, 0);
      const totalMarket2026 = countryMarketSizing.reduce((s, c) => s + c.marketSizeM2026, 0);
      const totalMarket2027 = countryMarketSizing.reduce((s, c) => s + c.marketSizeM2027, 0);
      const totalInfluenceable2025 = Math.round(countryMarketSizing.reduce((s, c) => s + c.influenceableM2025, 0) * 10) / 10;
      const totalInfluenceable2026 = Math.round(countryMarketSizing.reduce((s, c) => s + c.influenceableM2026, 0) * 10) / 10;
      const totalInfluenceable2027 = Math.round(countryMarketSizing.reduce((s, c) => s + c.influenceableM2027, 0) * 10) / 10;

      const focusAreas = demandMapping
        .map(dm => {
          const demandArea = scoredDemandAreas.find(s => s.area === dm.area);
          const marketRelevance = demandArea ? (demandArea.matchingProspects / Math.max(prospects.length, 1)) * 100 : 0;
          const focusScore = Math.round(
            (dm.demandIntensity * 0.4) + (Math.max(dm.opportunityGap, 0) * 0.3) + (marketRelevance * 0.3)
          );
          return {
            area: dm.area,
            focusScore: Math.min(focusScore, 100),
            demandIntensity: dm.demandIntensity,
            opportunityGap: dm.opportunityGap,
            nttCapability: dm.nttCapabilityScore,
            alignment: dm.alignment,
            action: dm.action,
            marketGrowth: demandArea?.marketGrowthPct || 0,
            sapDirection: demandArea?.sapDirection || "",
            formula: `Focus = (demand[${dm.demandIntensity}] × 0.4) + (gap[${Math.max(dm.opportunityGap, 0)}] × 0.3) + (marketRel[${Math.round(marketRelevance)}] × 0.3) = ${Math.min(focusScore, 100)}/100`,
          };
        })
        .sort((a, b) => b.focusScore - a.focusScore)
        .slice(0, 7);

      const serviceRevenuePotential = scoredDemandAreas.map(da => {
        const servicePct = da.matchingProspects / Math.max(prospects.length, 1);
        const serviceMarket2025 = Math.round(totalMarket2025 * servicePct);
        const serviceInfluenceable = Math.round(totalInfluenceable2025 * servicePct * 10) / 10;
        return {
          area: da.area,
          serviceMarketM: serviceMarket2025,
          influenceableM: serviceInfluenceable,
          demandIntensity: da.demandIntensity,
          formula: `ServiceTAM = totalMarket[$${totalMarket2025}M] × servicePct[${(servicePct * 100).toFixed(1)}%] = $${serviceMarket2025}M → influenceable $${serviceInfluenceable}M`,
        };
      });

      res.json({
        demandAreas: scoredDemandAreas,
        demandMapping,
        countryMarketSizing,
        focusAreas,
        serviceRevenuePotential,
        revenueSummary: {
          totalMarket2025: totalMarket2025,
          totalMarket2026: totalMarket2026,
          totalMarket2027: totalMarket2027,
          totalInfluenceable2025: totalInfluenceable2025,
          totalInfluenceable2026: totalInfluenceable2026,
          totalInfluenceable2027: totalInfluenceable2027,
          captureRateAvgPct: Math.round(countryMarketSizing.reduce((s, c) => s + c.captureRatePct, 0) / countryMarketSizing.length * 10) / 10,
        },
        metadata: {
          totalProspects: prospects.length,
          totalCustomers: customers.length,
          totalAMS: ams.length,
          marketDataSource: "Cognitive Market Research, Market Data Forecast, Business Research Insights (2024-2025 estimates)",
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/capabilities", (_req, res) => {
    res.json({
      companyOverview: {
        name: "NTT DATA Business Solutions",
        founded: 1989,
        headquarters: "Bielefeld, Germany",
        revenue: "1.85 Billion EUR (2024)",
        employees: "16,700+",
        consultants: "14,400+",
        datacenters: 10,
        countries: "30+",
        customers: "10,000+",
        sapPartnerStatus: "SAP Platinum Partner",
        parentCompany: "NTT DATA, Inc.",
        nttGroupRevenue: "$93B",
        nttEmployees: "330,000+",
      },
      strategicAreas: [
        {
          title: "SAP-Centric with Microsoft & ServiceNow",
          description: "SAP as ERP backbone, ServiceNow for enhanced workflows, Microsoft for cloud and collaboration. Complete IT service landscape.",
          icon: "layers",
        },
        {
          title: "Industry & Technology Excellence",
          description: "Strengthening global and industry-specific expertise. Centers of Excellence for consistent global service with local adaptations.",
          icon: "target",
        },
        {
          title: "AI-Driven Asset-Based Consulting",
          description: "Proprietary solutions and IP assets. AI-driven solutions including GenAI to improve productivity and consulting efficiency.",
          icon: "brain",
        },
        {
          title: "Strategic M&A Growth",
          description: "Core growth strategy through acquisitions. Expanding expertise in niche markets and service capabilities globally.",
          icon: "trending-up",
        },
      ],
      topIndustries: [
        "Automotive",
        "Energy & Utilities",
        "Manufacturing & CPG",
        "Life Sciences & Pharma",
        "Telco, Media & Technology",
        "Public Sector",
        "Financial Services",
        "Travel, Transport & Logistics",
        "Retail",
        "Higher Education & Research",
        "Infrastructure",
        "Healthcare",
      ],
      services: [
        { name: "SAP S/4HANA Transformation", description: "End-to-end S/4HANA implementation and migration" },
        { name: "Cloud Migration (RISE with SAP)", description: "Move to SAP cloud with RISE program support" },
        { name: "Application Management Services", description: "Ongoing support and optimization of SAP landscapes" },
        { name: "Managed Cloud Services", description: "Hosting and managing SAP environments in the cloud" },
        { name: "SAP Business Technology Platform", description: "Integration, extension, and analytics on BTP" },
        { name: "SAP SuccessFactors", description: "Human capital management and HR transformation" },
        { name: "SAP Customer Experience", description: "CRM and customer engagement solutions" },
        { name: "Data & Analytics", description: "SAP Analytics Cloud, BW/4HANA, and data management" },
        { name: "Digital Supply Chain", description: "SAP IBP, Ariba, and supply chain optimization" },
        { name: "Sustainability Solutions", description: "SAP Sustainability Control Tower and ESG reporting" },
      ],
      apacPresence: {
        australia: { experts: "75+", implementations: "100+", yearsExperience: 35, offices: 4, gtmTeam: 9 },
        indonesia: { implementations: "70+", customers: "~300", consultants: "~350", provinces: "15+", countries: "6+" },
        malaysia: { employees: "500+", s4hanaProjects: 25, dealsWon2024: 147, customers: 233, consultants: 53, established: 2019 },
        singapore: { presence: true, regional: true },
      },
    });
  });

  app.get("/api/market-analysis", (_req, res) => {
    const prospects = getProspects();
    const customers = getCustomers();
    const ams = getAMSCustomers();

    const totalRevenue = prospects.reduce((sum, p) => sum + (p.revenue || 0), 0);
    const avgRevenue = prospects.length > 0 ? totalRevenue / prospects.length : 0;

    const migrationTargets = prospects.filter(p => p.migrationTarget === "Migration Target");
    const managedServices = prospects.filter(p => p.migrationTarget === "Managed Services Potential");

    const opportunityScore = (p: ProspectRecord) => {
      let score = 0;
      if (p.migrationTarget === "Migration Target") score += 40;
      if (p.migrationTarget === "Managed Services Potential") score += 25;
      if (p.sapInstallBase === "Yes") score += 20;
      if (p.nttCustomer === "Existing Customer") score += 15;
      if (p.revenue > 10000000000) score += 10;
      if (p.revenue > 1000000000) score += 5;
      return Math.min(score, 100);
    };

    const topOpportunities = prospects
      .map(p => ({ ...p, score: opportunityScore(p) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 50);

    const amsMatched = ams.filter(a => a.category === "Matched");
    const amsFocusCountries = ams.filter(a => ["Singapore", "Malaysia", "Indonesia", "Australia"].includes(a.country));

    res.json({
      totalAddressableMarket: {
        totalProspects: prospects.length,
        totalRevenue,
        avgRevenue,
        migrationTargets: migrationTargets.length,
        managedServicesPotential: managedServices.length,
      },
      sapEcosystemTrends: [
        { trend: "S/4HANA Migration Deadline 2027", impact: "High", description: "SAP ECC end of maintenance drives urgent migration needs across APAC" },
        { trend: "RISE with SAP Adoption", impact: "High", description: "Cloud-first approach gaining momentum in Southeast Asia" },
        { trend: "SAP BTP Growth", impact: "Medium", description: "Business Technology Platform enabling innovation and integration" },
        { trend: "AI & ML in SAP", impact: "Medium", description: "Joule AI copilot and embedded AI driving digital transformation" },
        { trend: "Industry Cloud Solutions", impact: "Medium", description: "Vertical-specific cloud solutions gaining traction" },
        { trend: "Sustainability Reporting", impact: "Growing", description: "ESG compliance driving SAP Sustainability solutions adoption" },
      ],
      amsInsights: {
        totalAMSCustomers: ams.length,
        matchedWithSAP: amsMatched.length,
        focusCountryAMS: amsFocusCountries.length,
        notMovedToCloud: amsMatched.filter(a => a.moveToCloud === "No").length,
        noPipeline: ams.filter(a => a.pipelineSAPCRM === "No").length,
        totalContractValue: ams.reduce((s, a) => s + a.amsContractValue, 0),
      },
      topOpportunities,
      existingCustomerCount: customers.length,
    });
  });

  app.get("/api/opportunities", (req, res) => {
    try {
      let prospects = getProspects();
      const { country, minScore } = req.query;

      if (country && country !== "all") {
        prospects = prospects.filter(p => p.country === country);
      }

      const scored = prospects.map(p => {
        let score = 0;
        if (p.migrationTarget === "Migration Target") score += 40;
        if (p.migrationTarget === "Managed Services Potential") score += 25;
        if (p.sapInstallBase === "Yes") score += 20;
        if (p.nttCustomer === "Existing Customer") score += 15;
        if (p.revenue > 10000000000) score += 10;
        else if (p.revenue > 1000000000) score += 5;
        return { ...p, score: Math.min(score, 100) };
      });

      let filtered = scored;
      if (minScore) {
        filtered = scored.filter(p => p.score >= parseInt(minScore as string));
      }

      filtered.sort((a, b) => b.score - a.score);

      res.json({
        total: filtered.length,
        data: filtered,
        scoreBuckets: {
          high: filtered.filter(p => p.score >= 60).length,
          medium: filtered.filter(p => p.score >= 30 && p.score < 60).length,
          low: filtered.filter(p => p.score < 30).length,
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/executive-summary", (_req, res) => {
    try {
      const prospects = getProspects();
      const customers = getCustomers();
      const ams = getAMSCustomers();

      const companySnapshot = {
        name: "NTT DATA Business Solutions",
        parentCompany: "NTT DATA, Inc.",
        revenue: "€1.85B",
        nttGroupRevenue: "$93B",
        employees: "16,700+",
        consultants: "14,400+",
        sapPartnerStatus: "SAP Platinum Partner",
        countries: "30+",
        globalCustomers: "10,000+",
        datacenters: 10,
        topIndustries: 12,
        apacCountries: 4,
        awards: [
          "Everest Group Leader & Star Performer 2025",
          "IDC MarketScape Leader — APAC SAP 2024",
          "4 SAP Pinnacle Awards 2025",
          "Microsoft GSI Growth Champion 2025",
          "RISE with SAP Validated (1 of 8 globally)",
        ],
      };

      const competitorKeywords = [
        "deloitte", "dxc", "capgemini", "accenture", "infosys",
        "tata consultancy", "tcs ", "cognizant", "hcl technologies",
        "tech mahindra", "fujitsu", "sap se",
      ];
      const filteredProspects = prospects.filter(p => {
        const nameLower = p.accountName.toLowerCase();
        if (nameLower.includes("wipro unza")) return true;
        return !competitorKeywords.some(kw => nameLower.includes(kw));
      });

      const migrationTargets = prospects.filter(p => p.migrationTarget === "Migration Target").length;
      const existingCustomers = prospects.filter(p => p.nttCustomer === "Existing Customer").length;

      const focusCountryMapExec: Record<string, string> = { "Australia": "Australia/NZ", "BU Malaysia": "Malaysia" };
      const focusCountries = ["Singapore", "Malaysia", "Indonesia", "Australia/NZ"];
      const prospectNamesLower = new Set(filteredProspects.map(p => p.accountName.toLowerCase().trim()));

      const amsInScope = ams.filter(a => {
        const mapped = focusCountryMapExec[a.country] || a.country;
        if (!focusCountries.includes(mapped)) return false;
        const amsNameLower = (a.nttCustomerName || "").toLowerCase().trim();
        if (competitorKeywords.some(kw => amsNameLower.includes(kw)) && !amsNameLower.includes("wipro unza")) return false;
        return !prospectNamesLower.has(amsNameLower);
      });

      const industryScores: Record<string, number> = {
        "Mining": 7, "Energy & Utilities": 7, "Energy & Utility": 7, "Oil and Gas": 7, "Oil refining MNC, group sales": 6,
        "BFSI": 6, "Banking": 6, "Discrete Manufacturing": 6, "Process Manufacturing": 6, "Manufacturing": 6,
        "CPG": 5, "Consumer Products": 5, "FMCG subsidiary, Indian MNC\t": 5,
        "Retail": 4, "Retail/Wholesale": 4, "Retail / Wholesale": 4, "Wholesale Distribution": 4,
        "Automotive": 4, "Japanese automotive": 4, "Automotive MNC": 4,
        "Pharma / Lifesciences": 4, "Pharma/Healthcare": 4,
        "Public Sector": 4, "Tech/Telco/Media": 3, "Telecommunication": 3, "Electronics": 3,
        "Logistics & Transportation": 3, "AVIATION": 3,
        "Utilities": 5, "Engineering": 3, "Hospitality": 2,
      };
      const countryScoresExec: Record<string, number> = {
        "Indonesia": 3, "Australia/NZ": 2, "Malaysia": 2, "Singapore": 1,
      };

      const scoredProspects = filteredProspects.map(p => {
        let score = 0;
        if (p.migrationTarget === "Migration Target") score += 30;
        if (p.migrationTarget === "Managed Services Potential") score += 18;
        if (p.sapInstallBase === "Yes") score += 15;
        if (p.nttCustomer === "Existing Customer") score += 12;
        const rev = Math.max(p.revenue || 0, 1e6);
        score += Math.min(15, Math.round(Math.log10(rev) / Math.log10(400e9) * 15));
        score += industryScores[p.broaderIndustry || p.industry || ""] || 2;
        score += countryScoresExec[p.country] || 1;

        let assignedTier: string;
        if (p.sourceTier && p.country === "Singapore") {
          if (p.sourceTier === "Tier 1") assignedTier = "Strategic";
          else if (p.sourceTier === "Tier 2") assignedTier = "Growth";
          else assignedTier = "Nurture";
        } else {
          if (score >= 67) assignedTier = "Strategic";
          else if (score >= 47) assignedTier = "Growth";
          else assignedTier = "Nurture";
        }
        return { ...p, score, assignedTier };
      });

      const tier1 = scoredProspects.filter(p => p.assignedTier === "Strategic");
      const tier2 = scoredProspects.filter(p => p.assignedTier === "Growth");
      const tier3 = scoredProspects.filter(p => p.assignedTier === "Nurture");

      const t1PenExec = 0.15;
      const t1ActiveExec = Math.round(tier1.length * t1PenExec);
      const t1PipeM = Math.round(t1ActiveExec * 10 * 10) / 10;
      const t2PipeMExec = Math.round(tier2.length * 350000 / 1e6 * 10) / 10;
      const t3PipeMExec = Math.round(tier3.length * 125000 / 1e6 * 10) / 10;
      const prospectPipeline = Math.round((t1PipeM + t2PipeMExec + t3PipeMExec) * 10) / 10;
      const amsUpsellPipelineM = Math.round(amsInScope.length * 250000 / 1e6 * 10) / 10;
      const totalPipelineExec = Math.round((prospectPipeline + amsUpsellPipelineM) * 10) / 10;

      const t1RevM = Math.round(t1PipeM * 0.35 * 10) / 10;
      const t2RevM = Math.round(t2PipeMExec * 0.25 * 10) / 10;
      const t3RevM = Math.round(t3PipeMExec * 0.15 * 10) / 10;
      const prospectRevenue = Math.round((t1RevM + t2RevM + t3RevM) * 10) / 10;
      const amsExpectedRevenueM = Math.round(amsUpsellPipelineM * 0.45 * 10) / 10;
      const expectedRevenueY1Exec = Math.round((prospectRevenue + amsExpectedRevenueM) * 10) / 10;

      const aeCount = Math.ceil(tier1.length / 8) + Math.ceil(tier2.length / 15);
      const saCount = Math.ceil(tier1.length / 10) + Math.ceil((tier2.length + tier3.length) / 25);
      const bdrCount = Math.ceil(tier3.length / 30) + Math.ceil(tier2.length / 20);
      const totalHeadcountExec = aeCount + saCount + bdrCount;
      const totalInvestmentExec = aeCount * 180000 + saCount * 160000 + bdrCount * 90000;

      const nonT1PipeExec = t2PipeMExec + t3PipeMExec + amsUpsellPipelineM;
      const t1PenRatesExec = [0.15, 0.25, 0.35];
      const fyPipelinesExec = t1PenRatesExec.map((pen, i) => {
        const growthFactor = [1.0, 1.15, 1.3][i];
        const t1Pipe = Math.round(tier1.length * pen) * 10;
        return Math.round((t1Pipe + nonT1PipeExec * growthFactor) * 10) / 10;
      });
      const blendedWinRateExec = Math.round(expectedRevenueY1Exec / Math.max(totalPipelineExec, 0.1) * 100 * 10) / 10;

      const fyYearsExec = [
        { label: "FY26", pipelineM: fyPipelinesExec[0], winRatePct: blendedWinRateExec, marketM: 447.9, t1Pen: 15 },
        { label: "FY27", pipelineM: fyPipelinesExec[1], winRatePct: 38, marketM: 487, t1Pen: 25 },
        { label: "FY28", pipelineM: fyPipelinesExec[2], winRatePct: 42, marketM: 530, t1Pen: 35 },
      ];

      const annualSummaryExec = fyYearsExec.map(fy => {
        const fyRevenue = Math.round(fy.pipelineM * fy.winRatePct / 100 * 10) / 10;
        return { year: fy.label, pipelineM: fy.pipelineM, revenueM: fyRevenue, winRatePct: fy.winRatePct, marketM: fy.marketM, t1PenetrationPct: fy.t1Pen };
      });

      const threeYearPipeline = Math.round(annualSummaryExec.reduce((s, a) => s + a.pipelineM, 0) * 10) / 10;
      const threeYearRevenue = Math.round(annualSummaryExec.reduce((s, a) => s + a.revenueM, 0) * 10) / 10;
      const totalInvestment3YK = Math.round(totalInvestmentExec / 1000 * (1 + 1.15 + 1.25));
      const roiY1 = Math.round((expectedRevenueY1Exec * 1e6 / totalInvestmentExec - 1) * 100);
      const roi3Y = Math.round((threeYearRevenue * 1e6 / (totalInvestment3YK * 1000) - 1) * 100);

      const marketOpportunity = {
        totalSAPProspects: prospects.length,
        filteredProspects: filteredProspects.length,
        migrationTargets,
        migrationPct: Math.round(migrationTargets / prospects.length * 100),
        existingCustomers,
        amsAccountsInScope: amsInScope.length,
        influenceableMarketM: 447.9,
        marketGrowthTo530M: "$447.9M → $487M → $530M (FY26–FY28)",
        totalSAPMarketM: 2618,
      };

      const gtmSummary = {
        totalProspectAccounts: filteredProspects.length,
        totalAmsAccounts: amsInScope.length,
        totalAccounts: filteredProspects.length + amsInScope.length,
        tierDistribution: { strategic: tier1.length, growth: tier2.length, nurture: tier3.length },
        pipelineY1M: totalPipelineExec,
        revenueY1M: expectedRevenueY1Exec,
        threeYearPipelineM: threeYearPipeline,
        threeYearRevenueM: threeYearRevenue,
        investmentY1K: totalInvestmentExec / 1000,
        headcount: totalHeadcountExec,
        roiY1Pct: roiY1,
        roi3YPct: roi3Y,
        blendedWinRatePct: Math.round(expectedRevenueY1Exec / totalPipelineExec * 100 * 10) / 10,
        annualRoadmap: annualSummaryExec,
        competitorsExcluded: prospects.length - filteredProspects.length,
      };

      const industryMapExec: Record<string, string[]> = {
        "S/4HANA Transformation": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Automotive", "Pharma / Lifesciences", "Pharma/Healthcare", "Tech/Telco/Media", "Public Sector", "Others", "Banking", "Electronics", "Manufacturing", "Logistics & Transportation", "Professional Services", "Energy & Utility"],
        "RISE with SAP / Cloud": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "Tech/Telco/Media", "BFSI", "Retail/Wholesale", "Retail / Wholesale", "Retail"],
        "Application Management Services": ["Discrete Manufacturing", "Energy & Utilities", "CPG", "BFSI", "Mining"],
        "SAP BTP & Integration": ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG"],
        "Data & Analytics": ["BFSI", "Tech/Telco/Media", "Discrete Manufacturing", "Energy & Utilities", "CPG", "Mining"],
      };

      const amsServiceWeightsExec: Record<string, number> = {
        "S/4HANA Transformation": 0.8, "RISE with SAP / Cloud": 0.6,
        "Application Management Services": 1.0, "SAP BTP & Integration": 0.3,
        "Data & Analytics": 0.4,
      };
      const amsCountriesInScope = ["Singapore", "Malaysia", "Indonesia", "Australia"];
      const amsMatchedInScope = ams.filter(a => a.category === "Matched" && amsCountriesInScope.includes(a.country));

      const skillProfilesExec: Record<string, { score: number; note: string }> = {
        "S/4HANA Transformation": { score: 85, note: "Deep migration expertise, large certified S/4HANA pool, offshore scale in India/PH/VN" },
        "Application Management Services": { score: 90, note: "Core AMS strength, dedicated India/PH/VN delivery centers" },
        "RISE with SAP / Cloud": { score: 75, note: "1 of 8 RISE validated globally, growing cloud team" },
        "Data & Analytics": { score: 60, note: "Growing analytics practice, India-based analytics CoE" },
        "SAP BTP & Integration": { score: 50, note: "Emerging BTP developer pool, building Clean Core capability" },
      };

      const serviceActionsExec: Record<string, string[]> = {
        "S/4HANA Transformation": [
          "Leverage ECC 2027 deadline — run migration assessment workshops with quick-start packages",
          "Showcase RISE validation and offshore cost advantage vs. Big 4 competitors",
          "Build industry-specific S/4HANA accelerators for Mining, Energy, BFSI using India CoE",
        ],
        "Application Management Services": [
          "Convert AMS base to transformation deals — 'AMS-to-Transform' play for 129 accounts",
          "Promote offshore model as 30-40% cost advantage over competitors' onshore delivery",
          "Embed AI-driven monitoring and predictive maintenance into AMS contracts",
        ],
        "RISE with SAP / Cloud": [
          "Activate SAP co-sell motions leveraging RISE validated partner status",
          "Build cloud migration factory in India with standardized tooling",
          "Target 124 AMS accounts not on cloud — offer RISE migration bundles",
        ],
        "Data & Analytics": [
          "Recruit 20+ SAP Analytics Cloud specialists in India CoE",
          "Build GenAI-powered insights overlay on SAP data as differentiator",
          "Create industry-specific analytics dashboards with reference cases",
        ],
        "SAP BTP & Integration": [
          "Accelerate BTP developer certification — target 50+ certified by FY27",
          "Build Clean Core extension library with pre-built BTP apps",
          "Partner with SAP on BTP co-innovation for joint go-to-market",
        ],
      };

      const topCapabilities = Object.entries(industryMapExec).map(([service, relIndustries]) => {
        const marketDemand = prospects.filter(p => relIndustries.includes(p.broaderIndustry || p.industry)).length;
        const existingBase = customers.filter(c => relIndustries.some(ri => c.industryGroup.toLowerCase().includes(ri.toLowerCase().split(" ")[0]))).length;
        const sw = amsServiceWeightsExec[service] || 0.3;
        const amsPresence = Math.round(amsMatchedInScope.length * sw);
        const normD = (marketDemand / Math.max(prospects.length, 1)) * 100;
        const normB = (existingBase / Math.max(customers.length, 1)) * 100;
        const normA = (amsPresence / Math.max(ams.length, 1)) * 100;
        const sp = skillProfilesExec[service] || { score: 40, note: "General SAP consulting capability" };
        const normSkill = sp.score;
        const score = Math.min(Math.round((normD * 0.30) + (normB * 0.25) + (normA * 0.20) + (normSkill * 0.25)), 100);
        const winProb = score >= 50 ? "High" : score >= 30 ? "Medium" : "Low";
        const winProbPct = score >= 50 ? Math.min(60 + Math.round((score - 50) * 0.3), 80) : score >= 30 ? Math.min(35 + Math.round((score - 30) * 0.5), 55) : Math.max(15, Math.round(score * 0.7));
        const actions = serviceActionsExec[service] || [
          "Build certified resource pool", "Develop reference cases", "Activate SAP co-sell motions",
        ];
        return {
          service, score, marketDemand, existingBase,
          skillProfileScore: sp.score, skillProfileNote: sp.note,
          winProbability: winProb, winProbabilityPct: winProbPct,
          explanation: `NTT DATA scores ${score}% for ${service} — ${marketDemand} addressable prospects, ${existingBase} existing customers, skill profile ${sp.score}/100.`,
          actions,
        };
      }).sort((a, b) => b.score - a.score).slice(0, 5);

      const demandAreaDefs = [
        { area: "S/4HANA Migration", relevantIndustries: industryMapExec["S/4HANA Transformation"], marketGrowthPct: 25.9, urgency: "Critical", nttService: "S/4HANA Transformation" },
        { area: "AI-First (SAP Joule & GenAI)", relevantIndustries: ["Tech/Telco/Media", "BFSI", "Discrete Manufacturing", "CPG", "Energy & Utilities", "Retail/Wholesale", "Retail / Wholesale", "Retail", "Banking"], marketGrowthPct: 36.9, urgency: "High", nttService: "Data & Analytics" },
        { area: "RISE with SAP / Cloud ERP", relevantIndustries: industryMapExec["RISE with SAP / Cloud"], marketGrowthPct: 15.0, urgency: "High", nttService: "RISE with SAP / Cloud" },
        { area: "Clean Core & BTP Extensions", relevantIndustries: industryMapExec["SAP BTP & Integration"], marketGrowthPct: 18.0, urgency: "High", nttService: "SAP BTP & Integration" },
        { area: "Sustainability & ESG", relevantIndustries: ["Energy & Utilities", "Energy & Utility", "Mining", "Discrete Manufacturing", "CPG", "Public Sector"], marketGrowthPct: 20.0, urgency: "Medium", nttService: "Sustainability Solutions" },
      ];

      const topServiceScores: Record<string, number> = {};
      topCapabilities.forEach(c => { topServiceScores[c.service] = c.score; });

      const strategicAlignment = demandAreaDefs.map(da => {
        const matching = prospects.filter(p => da.relevantIndustries.includes(p.broaderIndustry || p.industry)).length;
        const migRelevant = prospects.filter(p => da.relevantIndustries.includes(p.broaderIndustry || p.industry) && p.migrationTarget === "Migration Target").length;
        const demandIntensity = Math.round(
          (matching / Math.max(prospects.length, 1)) * 100 * 0.3 +
          (migRelevant / Math.max(matching, 1)) * 100 * 0.3 +
          Math.min(da.marketGrowthPct / 40 * 100, 100) * 0.2 +
          (da.urgency === "Critical" ? 100 : da.urgency === "High" ? 75 : 50) * 0.2
        );
        const nttScore = topServiceScores[da.nttService] || 0;
        const gap = demandIntensity - nttScore;
        const alignment = nttScore >= 50 ? "Strong" : nttScore >= 30 ? "Moderate" : "Developing";
        return {
          area: da.area,
          demandIntensity: Math.min(demandIntensity, 100),
          nttCapabilityScore: nttScore,
          alignment,
          gap,
          action: gap > 30 ? "Invest Heavily" : gap > 15 ? "Accelerate" : gap > 0 ? "Maintain & Grow" : "Leverage Leadership",
          marketGrowthPct: da.marketGrowthPct,
          matchingProspects: matching,
        };
      }).sort((a, b) => b.demandIntensity - a.demandIntensity);

      const countryMarketDataExec: Record<string, { marketSizeM: number; cagr: number; playName: string }> = {
        "Indonesia": { marketSizeM: 575, cagr: 11.0, playName: "ECC Migration Blitz" },
        "Australia/NZ": { marketSizeM: 1200, cagr: 8.2, playName: "AMS-to-Transform Play" },
        "Malaysia": { marketSizeM: 350, cagr: 10.0, playName: "ECC Migration Blitz" },
        "Singapore": { marketSizeM: 493, cagr: 9.5, playName: "AMS-to-Transform Play" },
      };

      const countrySnapshot = focusCountries.map(c => {
        const prospectsInC = scoredProspects.filter(p => p.country === c);
        const t1 = prospectsInC.filter(p => p.assignedTier === "Strategic").length;
        const amsInC = amsInScope.filter(a => (focusCountryMapExec[a.country] || a.country) === c).length;
        const migTgts = prospectsInC.filter(p => p.migrationTarget === "Migration Target").length;
        const nttCust = prospectsInC.filter(p => p.nttCustomer === "Existing Customer").length;
        const market = countryMarketDataExec[c];
        const t1ActiveC = Math.round(t1 * t1PenExec);
        const t2InC = prospectsInC.filter(p => p.assignedTier === "Growth").length;
        const t3InC = prospectsInC.filter(p => p.assignedTier === "Nurture").length;
        const pipeM = Math.round((t1ActiveC * 10 + t2InC * 0.35 + t3InC * 0.125) * 10) / 10;

        return {
          country: c,
          prospects: prospectsInC.length,
          strategicAccounts: t1,
          amsAccounts: amsInC,
          migrationTargets: migTgts,
          existingCustomers: nttCust,
          pipelineM: pipeM,
          marketSizeM: market?.marketSizeM || 0,
          cagr: market?.cagr || 0,
          playName: market?.playName || "",
        };
      }).sort((a, b) => b.prospects - a.prospects);

      const tamMethodology = {
        tam: {
          label: "Total Addressable Market (TAM)",
          valueM: 2618,
          description: "Total SAP services market across 4 target countries. Includes S/4HANA migration, RISE with SAP, application management services (AMS), SAP BTP, analytics, and cloud ERP.",
          source: "IDC/Gartner APAC SAP Services Market Reports 2024-2025",
          countryBreakdown: [
            { country: "Singapore", marketM: 493, note: "Mature market, high cloud adoption, strong enterprise base" },
            { country: "Malaysia", marketM: 350, note: "Growing digital economy, government-driven IT modernization" },
            { country: "Indonesia", marketM: 575, note: "Largest SE Asia economy, rapid enterprise digitalization" },
            { country: "Australia/NZ", marketM: 1200, note: "Largest ANZ SAP market, mining & BFSI driven" },
          ],
          includes: ["S/4HANA implementation & migration", "RISE with SAP / Cloud ERP", "Application Management Services (AMS)", "SAP BTP & integration", "Analytics & data services", "Industry-specific solutions"],
        },
        influenceable: {
          label: "NTT DATA Influenceable Market",
          valueM: 447.9,
          description: "NTT DATA's addressable share of the TAM, calculated based on: Large Enterprise (LE) segment focus (excludes SME), SAP install base accounts only, NTT DATA's competitive positioning as SAP Platinum Partner across 4 countries, and win-rate-adjusted deal potential across target accounts.",
          formula: "Influenceable = TAM × LE share (~35%) × SAP IB penetration (~65%) × competitive positioning factor (~75%) ≈ $2,618M × 0.35 × 0.65 × 0.75 ≈ $447.9M",
          factors: [
            "LE segment focus: Only Large Enterprise accounts (>$500M revenue or strategic SAP spend)",
            "SAP install base filter: Only companies with confirmed SAP deployments",
            "Competitive positioning: NTT DATA Platinum Partner status, 4-country presence, RISE validated (1 of 8 globally)",
            `Target account base: ${filteredProspects.length} prospects + ${amsInScope.length} AMS accounts = ${filteredProspects.length + amsInScope.length} total`,
          ],
          growthTrajectory: [
            { year: "FY26", marketM: 447.9, growthPct: null, driver: "Baseline — ECC end-of-support urgency" },
            { year: "FY27", marketM: 487, growthPct: 8.7, driver: "APAC digital transformation CAGR + RISE adoption acceleration" },
            { year: "FY28", marketM: 530, growthPct: 8.8, driver: "Post-ECC migration wave + cloud-first mandates" },
          ],
        },
        pipeline: {
          label: "Y1 Pipeline",
          description: "Tier-weighted pipeline with penetration rate model for Tier 1 accounts. Not all strategic accounts will generate pipeline in Year 1 — 15% penetration applied.",
          model: {
            tier1: `${tier1.length} Strategic accounts × 15% penetration = ${t1ActiveExec} active × $10M avg deal = $${t1PipeM}M`,
            tier2: `${tier2.length} Growth accounts × $350K avg deal = $${t2PipeMExec}M`,
            tier3: `${tier3.length} Nurture accounts × $125K avg deal = $${t3PipeMExec}M`,
            ams: `${amsInScope.length} AMS upsell accounts × $250K avg = $${amsUpsellPipelineM}M`,
          },
        },
        revenue: {
          label: "Expected Revenue",
          description: "Win-rate-adjusted revenue by tier. Win rates reflect enterprise sales cycle complexity and NTT DATA's competitive conversion history.",
          winRates: { tier1: "35%", tier2: "25%", tier3: "15%", ams: "45%" },
          blendedWinRatePct: blendedWinRateExec,
        },
      };

      res.json({
        companySnapshot,
        marketOpportunity,
        gtmSummary,
        tamMethodology,
        topCapabilities,
        strategicAlignment,
        countrySnapshot,
        metadata: {
          generatedAt: new Date().toISOString(),
          dataSource: `Real data: ${prospects.length} SAP LE prospects, ${customers.length} NTT customers, ${ams.length} AMS records`,
        },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/export-ppt", async (_req, res) => {
    try {
      const baseUrl = `http://localhost:${process.env.PORT || 5000}`;

      const fetchJson = async (path: string) => {
        const r = await fetch(`${baseUrl}${path}`);
        if (!r.ok) throw new Error(`Failed to fetch ${path}: ${r.status}`);
        return r.json();
      };

      const [execData, capData, capAnalysis, marketData, gtmData] = await Promise.all([
        fetchJson("/api/executive-summary"),
        fetchJson("/api/capabilities"),
        fetchJson("/api/capabilities/analysis"),
        fetchJson("/api/market-analysis"),
        fetchJson("/api/gtm-plan"),
      ]);

      const buffer = await generatePptx(execData, capData, capAnalysis, marketData, gtmData);

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.presentationml.presentation");
      res.setHeader("Content-Disposition", "attachment; filename=NTT_DATA_SAP_Market_Analysis.pptx");
      res.send(buffer);
    } catch (e: any) {
      console.error("PPT generation error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  return httpServer;
}
