import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useState } from "react";
import {
  TrendingUp, Users, Briefcase, Building, Award, Server, Globe, Shield,
  Brain, Target, Zap, Info, ChevronDown, ChevronUp, BarChart3, Cpu,
  Layers, Star, ArrowRight, Sparkles, MapPin, Factory, Database,
} from "lucide-react";

function ScoreBar({ score, maxScore = 100, color = "bg-primary" }: { score: number; maxScore?: number; color?: string }) {
  const pct = Math.min((score / maxScore) * 100, 100);
  return (
    <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function FormulaPopover({ formula, children }: { formula: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
        data-testid="btn-formula-toggle"
      >
        {children}
        <Info className="w-3.5 h-3.5" />
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 p-3 bg-popover border rounded-md shadow-lg text-xs font-mono text-muted-foreground max-w-md whitespace-pre-wrap" data-testid="formula-popover">
          {formula}
          <button onClick={() => setOpen(false)} className="block mt-2 text-primary text-xs">Close</button>
        </div>
      )}
    </div>
  );
}

function PositionBadge({ position }: { position: string }) {
  const colors: Record<string, string> = {
    Lead: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    Compete: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    Niche: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    Develop: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[position] || colors.Develop}`} data-testid={`badge-position-${position.toLowerCase()}`}>
      {position}
    </span>
  );
}

function RecommendBadge({ rec }: { rec: string }) {
  const colors: Record<string, string> = {
    "Defend & Scale": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    "Invest to Win": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Targeted Growth": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    "Build Capability": "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[rec] || colors["Build Capability"]}`}>
      {rec}
    </span>
  );
}

function scoreColor(score: number): string {
  if (score >= 70) return "bg-emerald-500";
  if (score >= 50) return "bg-blue-500";
  if (score >= 30) return "bg-amber-500";
  return "bg-slate-400";
}

function heatColor(score: number): string {
  if (score >= 70) return "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200";
  if (score >= 50) return "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200";
  if (score >= 30) return "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200";
  return "bg-slate-100 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300";
}

export default function Capabilities() {
  const { data: analysis, isLoading: loadingAnalysis } = useQuery<any>({
    queryKey: ["/api/capabilities/analysis"],
  });
  const { data: overview } = useQuery<any>({
    queryKey: ["/api/capabilities"],
  });

  const [expandedIndustry, setExpandedIndustry] = useState<string | null>(null);
  const [expandedCompetitor, setExpandedCompetitor] = useState<string | null>(null);
  const [expandedCSI, setExpandedCSI] = useState<string | null>(null);

  if (loadingAnalysis) {
    return (
      <div className="p-6 space-y-6" data-testid="capabilities-loading">
        <Skeleton className="h-8 w-80" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  if (!analysis) return null;

  const {
    serviceAreaIndex, industryStrengthIndex, geographyIndex,
    competitiveMatrix, competitors, aiPlatforms, aiCountryReadiness,
    aiIndustryReadiness, strategicFocus, nttDifferentiators, metadata,
  } = analysis;

  return (
    <div className="p-6 space-y-8" data-testid="capabilities-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">NTT DATA SAP Capabilities Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Strategic capability assessment for leadership — where we lead, where to focus, how to surpass competitors
        </p>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          <span data-testid="text-total-prospects">{metadata.totalProspects} SAP prospects analyzed</span>
          <span>•</span>
          <span data-testid="text-total-customers">{metadata.totalCustomers} existing customers</span>
          <span>•</span>
          <span data-testid="text-total-ams">{metadata.totalAMS} AMS accounts</span>
        </div>
      </div>

      {overview && (
        <Card data-testid="card-company-overview">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <CardTitle className="text-base font-medium">Company Snapshot</CardTitle>
              <Badge data-testid="badge-partner-status">{overview.companyOverview.sapPartnerStatus}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {[
                { label: "Revenue", value: overview.companyOverview.revenue?.split(" ")[0] || "€1.85B", icon: TrendingUp },
                { label: "Employees", value: overview.companyOverview.employees || "16,700+", icon: Users },
                { label: "SAP Consultants", value: overview.companyOverview.consultants || "14,400+", icon: Briefcase },
                { label: "Customers", value: overview.companyOverview.customers || "10,000+", icon: Building },
                { label: "Experience", value: "35+ yrs", icon: Award },
                { label: "Data Centers", value: String(overview.companyOverview.datacenters || 10), icon: Server },
                { label: "Countries", value: overview.companyOverview.countries || "30+", icon: Globe },
                { label: "NTT Group", value: overview.companyOverview.nttGroupRevenue || "$93B", icon: Shield },
              ].map((item, i) => (
                <div key={i} className="text-center p-2" data-testid={`stat-${item.label.toLowerCase().replace(/\s/g, '-')}`}>
                  <item.icon className="w-4 h-4 mx-auto text-primary mb-1" />
                  <p className="text-lg font-semibold">{item.value}</p>
                  <p className="text-[10px] text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Capability Strength Index (CSI)</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          CSI = market demand (30%) + existing customer base (25%) + AMS presence (20%) + <strong>skill profile (25%)</strong>, normalized to 0-100.
          Skill profile scores NTT DATA's 14,400+ SAP consultants with offshore delivery in India, Philippines, and Vietnam.
        </p>
        <Card data-testid="card-csi">
          <CardContent className="p-5">
            <div className="space-y-4">
              {serviceAreaIndex.map((sa: any, i: number) => {
                const wpBadge = sa.winProbability === "High"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                  : sa.winProbability === "Medium"
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
                const isExpanded = expandedCSI === sa.service;
                return (
                <div key={i} data-testid={`csi-row-${i}`}>
                  <div
                    className="flex items-center justify-between mb-1 cursor-pointer hover:bg-muted/30 rounded px-1 -mx-1"
                    onClick={() => setExpandedCSI(isExpanded ? null : sa.service)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium w-52 truncate" data-testid={`text-service-${i}`}>{sa.service}</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${wpBadge}`} data-testid={`badge-win-${i}`}>
                        {sa.winProbability} ({sa.winProbabilityPct}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div onClick={(e) => e.stopPropagation()}>
                        <FormulaPopover formula={sa.formula}>
                          <span className="text-lg font-bold" data-testid={`text-csi-score-${i}`}>{sa.score}</span>
                        </FormulaPopover>
                      </div>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                  </div>
                  <ScoreBar score={sa.score} color={scoreColor(sa.score)} />
                  <div className="flex gap-4 mt-1 text-[10px] text-muted-foreground">
                    <span>Demand: {sa.breakdown.demandComponent}</span>
                    <span>Base: {sa.breakdown.baseComponent}</span>
                    <span>AMS: {sa.breakdown.amsComponent}</span>
                    <span>Skill: {sa.breakdown.skillComponent}</span>
                  </div>
                  {isExpanded && (
                    <div className="mt-2 ml-1 p-3 rounded-md bg-muted/40 border border-muted space-y-2">
                      {sa.explanation && (
                        <p className="text-xs text-muted-foreground">{sa.explanation}</p>
                      )}
                      {sa.skillProfileNote && (
                        <p className="text-xs text-muted-foreground italic">
                          <strong>Skill Profile ({sa.skillProfileScore}/100):</strong> {sa.skillProfileNote}
                        </p>
                      )}
                      {sa.actions && sa.actions.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold mb-1">3 Actions to Win:</p>
                          <ol className="space-y-1">
                            {sa.actions.map((action: string, j: number) => (
                              <li key={j} className="flex gap-2 text-xs text-muted-foreground">
                                <span className="text-primary font-bold flex-shrink-0">{j + 1}.</span>
                                <span>{action}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );})}
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Factory className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Industry Strength Heatmap</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Industry score: prospect pool (35%) + migration rate (35%) + existing NTT customers (30%). Click any row for formula.
        </p>
        <Card data-testid="card-industry-heatmap">
          <ScrollArea className="w-full">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium text-muted-foreground">Industry</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Prospects</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Migration %</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">NTT Customers</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {industryStrengthIndex.map((ind: any, i: number) => (
                    <>
                      <tr
                        key={ind.industry}
                        className="border-b hover:bg-muted/50 cursor-pointer"
                        onClick={() => setExpandedIndustry(expandedIndustry === ind.industry ? null : ind.industry)}
                        data-testid={`row-industry-${i}`}
                      >
                        <td className="p-3 font-medium flex items-center gap-1">
                          {ind.industry}
                          {expandedIndustry === ind.industry ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </td>
                        <td className="p-3 text-center">{ind.prospectPool}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${heatColor(ind.migrationRate)}`}>
                            {ind.migrationRate}%
                          </span>
                        </td>
                        <td className="p-3 text-center">{ind.customerBase}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${heatColor(ind.score)}`} data-testid={`text-industry-score-${i}`}>
                            {ind.score}
                          </span>
                        </td>
                      </tr>
                      {expandedIndustry === ind.industry && (
                        <tr key={`${ind.industry}-formula`} className="bg-muted/30">
                          <td colSpan={5} className="p-3 text-xs font-mono text-muted-foreground" data-testid={`formula-industry-${i}`}>
                            {ind.formula}
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </CardContent>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Card>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Geographic Capability Map</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Country score: prospect volume (30%) + migration rate (25%) + NTT customer penetration (20%) + AMS coverage (25%).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {geographyIndex.map((geo: any, i: number) => (
            <Card key={geo.country} data-testid={`card-geo-${i}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-sm">{geo.country}</h3>
                  <FormulaPopover formula={geo.formula}>
                    <span className={`text-xl font-bold ${geo.score >= 60 ? "text-emerald-600" : geo.score >= 40 ? "text-blue-600" : "text-amber-600"}`} data-testid={`text-geo-score-${i}`}>
                      {geo.score}
                    </span>
                  </FormulaPopover>
                </div>
                <ScoreBar score={geo.score} color={scoreColor(geo.score)} />
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex justify-between"><span>SAP Prospects</span><span className="font-medium text-foreground">{geo.prospectCount}</span></div>
                  <div className="flex justify-between"><span>Migration Targets</span><span className="font-medium text-foreground">{geo.migrationTargets}</span></div>
                  <div className="flex justify-between"><span>NTT Customers</span><span className="font-medium text-foreground">{geo.existingCustomers}</span></div>
                  <div className="flex justify-between"><span>AMS Accounts</span><span className="font-medium text-foreground">{geo.amsCustomers}</span></div>
                  <div className="flex justify-between"><span>AMS Contract Value</span><span className="font-medium text-foreground">€{(geo.amsContractValue / 1000).toFixed(0)}K</span></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Competitive Positioning Matrix</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Where NTT DATA stands vs Accenture, Deloitte, TCS, Infosys, Wipro, IBM across each service area. Click to expand.
        </p>
        <Card data-testid="card-competitive-matrix">
          <ScrollArea className="w-full">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium text-muted-foreground">Service Area</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Position</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">NTT Score</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Adv. Score</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Strong Competitors</th>
                  </tr>
                </thead>
                <tbody>
                  {competitiveMatrix.map((cm: any, i: number) => (
                    <>
                      <tr
                        key={cm.service}
                        className="border-b hover:bg-muted/50 cursor-pointer"
                        onClick={() => setExpandedCompetitor(expandedCompetitor === cm.service ? null : cm.service)}
                        data-testid={`row-competitive-${i}`}
                      >
                        <td className="p-3 font-medium flex items-center gap-1">
                          {cm.service}
                          {expandedCompetitor === cm.service ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </td>
                        <td className="p-3 text-center"><PositionBadge position={cm.position} /></td>
                        <td className="p-3 text-center font-medium" data-testid={`text-comp-ntt-score-${i}`}>{cm.nttScore}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${heatColor(cm.advantageScore)}`}>
                            {cm.advantageScore}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {cm.competitorsStrong.slice(0, 3).map((c: string) => (
                              <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                            ))}
                            {cm.competitorsStrong.length > 3 && (
                              <Badge variant="outline" className="text-[10px]">+{cm.competitorsStrong.length - 3}</Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedCompetitor === cm.service && (
                        <tr key={`${cm.service}-detail`} className="bg-muted/30">
                          <td colSpan={5} className="p-4">
                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">{cm.reasoning}</p>
                              <p className="text-xs font-mono text-muted-foreground" data-testid={`formula-competitive-${i}`}>{cm.formula}</p>
                              {cm.competitorsWeak.length > 0 && (
                                <p className="text-xs">
                                  <span className="text-muted-foreground">Weak competitors here: </span>
                                  <span className="text-emerald-600 font-medium">{cm.competitorsWeak.join(", ")}</span>
                                  <span className="text-muted-foreground"> — opportunity to win</span>
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </CardContent>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
          {competitors.map((c: any, i: number) => (
            <Card key={c.name} data-testid={`card-competitor-${i}`}>
              <CardContent className="p-3">
                <h4 className="text-xs font-medium mb-1">{c.name}</h4>
                <p className="text-[10px] text-muted-foreground mb-1">{c.sapTier}</p>
                <p className="text-[10px] text-muted-foreground">{c.marketShare}</p>
                <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1">{c.aiCapability.split(",")[0]}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">AI & Data Platform Capability Spotlight</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Beyond SAP — how NTT DATA helps clients with AI across SAP Joule, Microsoft Fabric, Azure OpenAI, and GenAI consulting.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {aiPlatforms.map((p: any, i: number) => (
            <Card key={p.name} data-testid={`card-ai-platform-${i}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="text-sm font-medium">{p.name}</h4>
                    <Badge variant="outline" className="text-[10px] mt-0.5">{p.category}</Badge>
                  </div>
                  <Badge className={p.maturity === "Production" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" : "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"}>
                    {p.maturity}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{p.nttCapability}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-medium">{p.demandIndicator} {p.demandLabel}</span>
                </div>
                <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-2">{p.nttDifferentiator}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="card-ai-country-readiness">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                Country AI Readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiCountryReadiness.map((c: any, i: number) => (
                  <div key={c.country} data-testid={`ai-country-${i}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{c.country}</span>
                      <FormulaPopover formula={c.formula}>
                        <span className="text-lg font-bold" data-testid={`text-ai-country-score-${i}`}>{c.score}</span>
                      </FormulaPopover>
                    </div>
                    <ScoreBar score={c.score} color={scoreColor(c.score)} />
                    <div className="mt-1.5 grid grid-cols-2 gap-x-4 text-[10px] text-muted-foreground">
                      <span>Enterprise AI adoption: {c.enterpriseAIAdoption}%</span>
                      <span>SAP prospects: {c.prospectCount}</span>
                      <span>AMS presence: {c.amsPresence}</span>
                      <span>Population AI: {c.populationAIUsage}%</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">{c.govtInvestmentDesc}</p>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-0.5">{c.keyTrend}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-ai-industry-readiness">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Cpu className="w-4 h-4 text-muted-foreground" />
                Industry AI Demand
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {aiIndustryReadiness.slice(0, 8).map((ind: any, i: number) => (
                  <div key={ind.industry} data-testid={`ai-industry-${i}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium truncate max-w-[180px]">{ind.industry}</span>
                      <FormulaPopover formula={ind.formula}>
                        <span className="text-sm font-bold" data-testid={`text-ai-industry-score-${i}`}>{ind.aiReadinessScore}</span>
                      </FormulaPopover>
                    </div>
                    <ScoreBar score={ind.aiReadinessScore} color={scoreColor(ind.aiReadinessScore)} />
                    <div className="flex gap-3 mt-0.5 text-[10px] text-muted-foreground">
                      <span>Tech affinity: {ind.techAffinityScore}</span>
                      <span>Migration: {ind.migrationRate}%</span>
                      <span>Pool: {ind.prospectCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-4" data-testid="card-ai-differentiators">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              NTT DATA AI Differentiators
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-medium mb-2 text-muted-foreground uppercase tracking-wide">Key AI Metrics</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Dev Time Reduction", value: nttDifferentiators.aiStats.virtualConsultantDevReduction },
                    { label: "Cost Reduction", value: nttDifferentiators.aiStats.virtualConsultantCostReduction },
                    { label: "GenAI Deploy Time", value: `${nttDifferentiators.aiStats.genaiDeploymentWeeks} weeks` },
                    { label: "Dev Days Saved", value: String(nttDifferentiators.aiStats.genaiAcceleratorDaysSaved) },
                    { label: "MS Certified Specialists", value: nttDifferentiators.aiStats.microsoftCertifiedSpecialists },
                    { label: "SAP Consultants", value: nttDifferentiators.aiStats.sapConsultants },
                  ].map((item, i) => (
                    <div key={i} className="p-2 rounded bg-muted/50" data-testid={`stat-ai-${i}`}>
                      <p className="text-lg font-bold text-primary">{item.value}</p>
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-medium mb-2 text-muted-foreground uppercase tracking-wide">Industry Recognition</h4>
                <div className="space-y-2">
                  {nttDifferentiators.awards.map((a: string, i: number) => (
                    <div key={i} className="flex items-start gap-2" data-testid={`award-${i}`}>
                      <Award className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs">{a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">2-3 Year Strategic Focus Areas</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Data-driven prioritization: competitive advantage (40%) + capability strength (30%) + market demand (30%). Top areas where NTT DATA should invest.
        </p>
        <div className="space-y-3">
          {strategicFocus.map((sf: any, i: number) => (
            <Card key={sf.area} data-testid={`card-focus-${i}`} className={i === 0 ? "border-primary/50 shadow-sm" : ""}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-medium" data-testid={`text-focus-area-${i}`}>{sf.area}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <PositionBadge position={sf.position} />
                        <RecommendBadge rec={sf.recommendation} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Comp. Adv.</p>
                      <p className="text-sm font-bold">{sf.competitiveAdvantage}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Capability</p>
                      <p className="text-sm font-bold">{sf.capabilityStrength}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground">Demand</p>
                      <p className="text-sm font-bold">{sf.marketDemand}</p>
                    </div>
                    <FormulaPopover formula={sf.formula}>
                      <span className={`text-xl font-bold ${sf.focusScore >= 50 ? "text-emerald-600" : "text-blue-600"}`} data-testid={`text-focus-score-${i}`}>
                        {sf.focusScore}
                      </span>
                    </FormulaPopover>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
