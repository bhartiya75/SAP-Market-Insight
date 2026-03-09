import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Fragment, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  TrendingUp, AlertTriangle, CheckCircle, Globe, DollarSign, BarChart3, Cloud, Server,
  Info, ChevronDown, ChevronUp, Target, Zap, ArrowRight, MapPin, Layers, Brain, Compass,
} from "lucide-react";

const COLORS = ["hsl(211, 100%, 45%)", "hsl(195, 85%, 38%)", "hsl(220, 60%, 42%)", "hsl(150, 60%, 40%)", "hsl(280, 55%, 45%)", "hsl(30, 85%, 50%)"];

function formatCurrency(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  return `$${value.toLocaleString()}`;
}

function formatContractValue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e6) return `€${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `€${(value / 1e3).toFixed(1)}K`;
  return `€${value.toFixed(0)}`;
}

function ScoreBar({ score, maxScore = 100, color = "bg-primary" }: { score: number; maxScore?: number; color?: string }) {
  const pct = maxScore > 0 ? Math.min((score / maxScore) * 100, 100) : 0;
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
        <div className="absolute z-50 top-full left-0 mt-1 p-3 bg-popover border rounded-md shadow-lg text-xs font-mono text-muted-foreground max-w-lg whitespace-pre-wrap" data-testid="formula-popover">
          {formula}
          <button onClick={() => setOpen(false)} className="block mt-2 text-primary text-xs">Close</button>
        </div>
      )}
    </div>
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

function UrgencyBadge({ urgency }: { urgency: string }) {
  const colors: Record<string, string> = {
    Critical: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    High: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    Medium: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    Ongoing: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[urgency] || colors.Medium}`}>
      {urgency}
    </span>
  );
}

function AlignmentBadge({ alignment }: { alignment: string }) {
  const colors: Record<string, string> = {
    Strong: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    Moderate: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    Developing: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[alignment] || colors.Developing}`}>
      {alignment}
    </span>
  );
}

function ActionBadge({ action }: { action: string }) {
  const colors: Record<string, string> = {
    "Invest Heavily": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    "Accelerate": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    "Maintain & Grow": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Leverage Leadership": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[action] || colors["Accelerate"]}`}>
      {action}
    </span>
  );
}

function getImpactBadgeVariant(impact: string) {
  if (impact === "High") return "default" as const;
  if (impact === "Medium") return "secondary" as const;
  return "outline" as const;
}

export default function MarketAnalysis() {
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/market-analysis"],
  });
  const { data: strategic, isLoading: loadingStrategic } = useQuery<any>({
    queryKey: ["/api/market-analysis/strategic"],
  });
  const { data: summary } = useQuery<any>({
    queryKey: ["/api/dashboard/summary"],
  });

  const [expandedDemand, setExpandedDemand] = useState<string | null>(null);
  const [expandedMapping, setExpandedMapping] = useState<string | null>(null);

  if (isLoading || loadingStrategic) {
    return (
      <div className="p-6 space-y-6" data-testid="market-analysis-loading">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  if (!data) return null;
  const { totalAddressableMarket: tam, sapEcosystemTrends, amsInsights } = data;

  const opportunityTypeData = [
    { name: "Migration Targets", value: tam.migrationTargets, fill: COLORS[0] },
    { name: "Managed Services", value: tam.managedServicesPotential, fill: COLORS[1] },
    { name: "Other", value: tam.totalProspects - tam.migrationTargets - tam.managedServicesPotential, fill: COLORS[3] },
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 space-y-8" data-testid="market-analysis-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">SAP Market Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Outside-in view: what SAP customers demand, where the market is heading, and where NTT DATA should focus
        </p>
      </div>

      {strategic && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card data-testid="stat-total-market">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total SAP Services Market</p>
                  <p className="text-2xl font-semibold" data-testid="text-total-market">${strategic.revenueSummary.totalMarket2025}M</p>
                  <p className="text-xs text-muted-foreground mt-1">4 countries (2025)</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-influenceable">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">NTT Influenceable Revenue</p>
                  <p className="text-2xl font-semibold text-emerald-600" data-testid="text-influenceable">${strategic.revenueSummary.totalInfluenceable2025}M</p>
                  <p className="text-xs text-muted-foreground mt-1">{strategic.revenueSummary.captureRateAvgPct}% avg capture rate</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-market-2027">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Market Projection (2027)</p>
                  <p className="text-2xl font-semibold" data-testid="text-market-2027">${strategic.revenueSummary.totalMarket2027}M</p>
                  <p className="text-xs text-muted-foreground mt-1">→ ${strategic.revenueSummary.totalInfluenceable2027}M influenceable</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-tam-prospects">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">SAP LE Prospects</p>
                  <p className="text-2xl font-semibold">{tam.totalProspects}</p>
                  <p className="text-xs text-muted-foreground mt-1">{tam.migrationTargets} migration targets</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {strategic && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium">SAP Customer Demand Radar (2025-2027)</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            What SAP customers want most — scored by demand intensity from real prospect data, SAP direction alignment, and market growth. Click any area for details.
          </p>
          <div className="space-y-3">
            {strategic.demandAreas.map((da: any, i: number) => (
              <Card key={da.area} data-testid={`card-demand-${i}`}>
                <CardContent className="p-4">
                  <div
                    className="cursor-pointer"
                    onClick={() => setExpandedDemand(expandedDemand === da.area ? null : da.area)}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                          {i + 1}
                        </div>
                        <div>
                          <h3 className="text-sm font-medium flex items-center gap-2" data-testid={`text-demand-area-${i}`}>
                            {da.area}
                            {expandedDemand === da.area ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </h3>
                          <div className="flex items-center gap-2 mt-0.5">
                            <UrgencyBadge urgency={da.urgency} />
                            <span className="text-[10px] text-muted-foreground">{da.matchingProspects} matching prospects</span>
                            <span className="text-[10px] text-muted-foreground">• {da.marketGrowthPct}% growth</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-32">
                          <ScoreBar score={da.demandIntensity} color={scoreColor(da.demandIntensity)} />
                        </div>
                        <FormulaPopover formula={da.formula}>
                          <span className="text-lg font-bold" data-testid={`text-demand-score-${i}`}>{da.demandIntensity}</span>
                        </FormulaPopover>
                      </div>
                    </div>
                  </div>
                  {expandedDemand === da.area && (
                    <div className="mt-3 pt-3 border-t space-y-2" data-testid={`detail-demand-${i}`}>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">SAP Direction</p>
                        <p className="text-xs mt-0.5">{da.sapDirection}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Customer Need</p>
                        <p className="text-xs mt-0.5">{da.customerNeed}</p>
                      </div>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>Migration relevant: {da.migrationRelevant}</span>
                        <span>NTT customers: {da.nttCustomerRelevant}</span>
                        <span>Maps to: {da.nttServiceMap}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {strategic && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium">Country SAP Services Market Sizing</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Total addressable market per country (USD) with NTT DATA influenceable revenue based on prospect penetration, customer base, AMS leverage, and competitive position.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strategic.countryMarketSizing.map((c: any, i: number) => (
              <Card key={c.country} data-testid={`card-country-market-${i}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium">{c.country}</h3>
                    <Badge variant="outline" className="text-xs">{c.cagr}% CAGR</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">2025</p>
                      <p className="text-lg font-bold" data-testid={`text-market-size-${i}`}>${c.marketSizeM2025}M</p>
                    </div>
                    <div className="text-center p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">2026</p>
                      <p className="text-lg font-bold">${c.marketSizeM2026}M</p>
                    </div>
                    <div className="text-center p-2 rounded bg-muted/50">
                      <p className="text-xs text-muted-foreground">2027</p>
                      <p className="text-lg font-bold">${c.marketSizeM2027}M</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-emerald-800 dark:text-emerald-200">NTT Influenceable Revenue</span>
                      <FormulaPopover formula={c.formula}>
                        <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300" data-testid={`text-influenceable-${i}`}>
                          ${c.influenceableM2025}M
                        </span>
                      </FormulaPopover>
                    </div>
                    <div className="mt-1">
                      <ScoreBar score={c.captureRatePct} color="bg-emerald-500" />
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">{c.captureRatePct}% capture rate → ${c.influenceableM2026}M (2026) → ${c.influenceableM2027}M (2027)</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex justify-between"><span>SAP Customers</span><span className="font-medium text-foreground">{c.sapCustomers}</span></div>
                    <div className="flex justify-between"><span>NTT Prospects</span><span className="font-medium text-foreground">{c.nttProspects}</span></div>
                    <div className="flex justify-between"><span>Migration Targets</span><span className="font-medium text-foreground">{c.nttMigrationTargets}</span></div>
                    <div className="flex justify-between"><span>NTT Customers</span><span className="font-medium text-foreground">{c.nttExistingCustomers}</span></div>
                    <div className="flex justify-between"><span>AMS Accounts</span><span className="font-medium text-foreground">{c.amsAccounts}</span></div>
                  </div>
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-2">{c.sapExpansion}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Key deals: {c.keyDeals}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {strategic && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium">NTT Capability-to-Demand Mapping</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Mapping SAP market demand to NTT DATA's existing capabilities. Positive gap = underserved area worth investing in. Click rows for details.
          </p>
          <Card data-testid="card-demand-mapping">
            <ScrollArea className="w-full">
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium text-muted-foreground">SAP Demand Area</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Demand</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">NTT Capability</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Gap</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Alignment</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {strategic.demandMapping.map((dm: any, i: number) => (
                      <Fragment key={dm.area}>
                        <tr
                          className="border-b hover:bg-muted/50 cursor-pointer"
                          onClick={() => setExpandedMapping(expandedMapping === dm.area ? null : dm.area)}
                          data-testid={`row-mapping-${i}`}
                        >
                          <td className="p-3 font-medium flex items-center gap-1">
                            {dm.area}
                            {expandedMapping === dm.area ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${heatColor(dm.demandIntensity)}`}>
                              {dm.demandIntensity}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${heatColor(dm.nttCapabilityScore)}`}>
                              {dm.nttCapabilityScore}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${dm.opportunityGap > 30 ? "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200" : dm.opportunityGap > 15 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"}`} data-testid={`text-gap-${i}`}>
                              {dm.opportunityGap >= 0 ? "+" : ""}{dm.opportunityGap}
                            </span>
                          </td>
                          <td className="p-3 text-center"><AlignmentBadge alignment={dm.alignment} /></td>
                          <td className="p-3 text-center"><ActionBadge action={dm.action} /></td>
                        </tr>
                        {expandedMapping === dm.area && (
                          <tr className="bg-muted/30">
                            <td colSpan={6} className="p-3">
                              <p className="text-xs font-mono text-muted-foreground" data-testid={`formula-mapping-${i}`}>{dm.formula}</p>
                              <p className="text-xs text-muted-foreground mt-1">NTT Service: {dm.nttServiceMap}</p>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </CardContent>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </Card>
        </div>
      )}

      {strategic && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium">Key SAP Focus Areas for NTT DATA</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Top areas NTT DATA should prioritize: demand intensity (40%) + opportunity gap (30%) + market relevance (30%).
          </p>
          <div className="space-y-3">
            {strategic.focusAreas.map((fa: any, i: number) => (
              <Card key={fa.area} data-testid={`card-focus-${i}`} className={i === 0 ? "border-primary/50 shadow-sm" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i < 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                        {i + 1}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium" data-testid={`text-focus-area-${i}`}>{fa.area}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <AlignmentBadge alignment={fa.alignment} />
                          <ActionBadge action={fa.action} />
                          <span className="text-[10px] text-muted-foreground">{fa.marketGrowth}% market growth</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground">Demand</p>
                        <p className="text-sm font-bold">{fa.demandIntensity}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground">Gap</p>
                        <p className={`text-sm font-bold ${fa.opportunityGap > 30 ? "text-red-600" : fa.opportunityGap > 15 ? "text-amber-600" : "text-emerald-600"}`}>
                          {fa.opportunityGap >= 0 ? "+" : ""}{fa.opportunityGap}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-muted-foreground">NTT Cap.</p>
                        <p className="text-sm font-bold">{fa.nttCapability}</p>
                      </div>
                      <FormulaPopover formula={fa.formula}>
                        <span className={`text-xl font-bold ${fa.focusScore >= 60 ? "text-emerald-600" : "text-blue-600"}`} data-testid={`text-focus-score-${i}`}>
                          {fa.focusScore}
                        </span>
                      </FormulaPopover>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 ml-11">{fa.sapDirection}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {strategic && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium">Revenue Opportunity Summary</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-revenue-by-country">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">Influenceable Revenue by Country</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={strategic.countryMarketSizing}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="country" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                      <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v: number) => `$${v}M`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }}
                        formatter={(value: number) => [`$${value}M`, ""]}
                      />
                      <Bar dataKey="marketSizeM2025" name="Total Market" fill={COLORS[2]} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="influenceableM2025" name="NTT Influenceable" fill={COLORS[3]} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-revenue-by-service">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">Revenue Potential by Service Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2.5">
                  {strategic.serviceRevenuePotential.slice(0, 8).map((sr: any, i: number) => (
                    <div key={sr.area} data-testid={`service-revenue-${i}`}>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-medium truncate max-w-[200px]">{sr.area}</span>
                        <FormulaPopover formula={sr.formula}>
                          <span className="text-xs font-bold">${sr.influenceableM}M</span>
                        </FormulaPopover>
                      </div>
                      <ScoreBar score={sr.influenceableM} maxScore={Math.max(...strategic.serviceRevenuePotential.map((s: any) => s.influenceableM))} color="bg-emerald-500" />
                      <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
                        <span>TAM: ${sr.serviceMarketM}M</span>
                        <span>Demand: {sr.demandIntensity}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground mt-3 italic">
                  Note: Service areas overlap — the same prospect may need multiple services (e.g., S/4HANA Migration + RISE/Cloud). Individual service figures sum to more than the deduplicated total of ${strategic.revenueSummary.totalInfluenceable2025}M.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-4" data-testid="card-revenue-total">
            <CardContent className="p-5">
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted-foreground">Total Market 2025</p>
                  <p className="text-xl font-bold">${strategic.revenueSummary.totalMarket2025}M</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">NTT Influence 2025</p>
                  <p className="text-xl font-bold text-emerald-600" data-testid="text-total-influence-2025">${strategic.revenueSummary.totalInfluenceable2025}M</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Market 2026</p>
                  <p className="text-xl font-bold">${strategic.revenueSummary.totalMarket2026}M</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">NTT Influence 2026</p>
                  <p className="text-xl font-bold text-emerald-600">${strategic.revenueSummary.totalInfluenceable2026}M</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Market 2027</p>
                  <p className="text-xl font-bold">${strategic.revenueSummary.totalMarket2027}M</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">NTT Influence 2027</p>
                  <p className="text-xl font-bold text-emerald-600" data-testid="text-total-influence-2027">${strategic.revenueSummary.totalInfluenceable2027}M</p>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground text-center mt-3">
                Source: {strategic.metadata.marketDataSource}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="chart-opportunity-types">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Opportunity Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={opportunityTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {opportunityTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {summary && (
          <Card data-testid="chart-country-tam">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Country-Level Prospect Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.countryBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="country" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                    <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }} />
                    <Bar dataKey="total" name="Total Prospects" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="nttCustomer" name="NTT Customers" fill={COLORS[3]} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="newName" name="Net New Names" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {amsInsights && amsInsights.totalAMSCustomers > 0 && (
        <Card data-testid="card-ams-cross-reference">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Cloud className="w-4 h-4 text-muted-foreground" />
              AMS Cross-Reference Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-md bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">Not Moved to Cloud</p>
                <p className="text-xl font-semibold text-yellow-600 dark:text-yellow-400">{amsInsights.notMovedToCloud}</p>
                <p className="text-[10px] text-muted-foreground">Cloud migration opportunity</p>
              </div>
              <div className="p-3 rounded-md bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">No SAP Pipeline</p>
                <p className="text-xl font-semibold text-yellow-600 dark:text-yellow-400">{amsInsights.noPipeline}</p>
                <p className="text-[10px] text-muted-foreground">DRS opportunity</p>
              </div>
              <div className="p-3 rounded-md bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">Focus Countries</p>
                <p className="text-xl font-semibold">{amsInsights.focusCountryAMS}</p>
                <p className="text-[10px] text-muted-foreground">SG, MY, ID, AU</p>
              </div>
              <div className="p-3 rounded-md bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">AMS Contract Value</p>
                <p className="text-xl font-semibold">{formatContractValue(amsInsights.totalContractValue)}</p>
                <p className="text-[10px] text-muted-foreground">Total managed value</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card data-testid="card-sap-trends">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">SAP Ecosystem Trends - APAC Impact</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sapEcosystemTrends.map((trend: any, i: number) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-md bg-muted/30" data-testid={`trend-item-${i}`}>
                <div className="mt-0.5">
                  {trend.impact === "High" ? (
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{trend.trend}</span>
                    <Badge variant={getImpactBadgeVariant(trend.impact)} className="text-xs">
                      {trend.impact} Impact
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{trend.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
