import type { Express } from "express";
import { createServer, type Server } from "http";
import { parseAllProspects, parseNTTCustomers, parseAMSCustomers, generateAnalytics } from "./data/parseExcel";
import type { ProspectRecord, CustomerRecord, AMSCustomerRecord } from "./data/parseExcel";

let cachedProspects: ReturnType<typeof parseAllProspects> | null = null;
let cachedCustomers: ReturnType<typeof parseNTTCustomers> | null = null;
let cachedAMS: ReturnType<typeof parseAMSCustomers> | null = null;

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
      const { industry, search, tshirtSize } = req.query;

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
      res.json({
        total: customers.length,
        data: customers,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/ams-customers", (req, res) => {
    try {
      let ams = getAMSCustomers();
      const { country, customerSegment, moveAccount, pipelineSAPCRM, category, search } = req.query;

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

  return httpServer;
}
