import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Fragment, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Area, AreaChart,
} from "recharts";
import {
  TrendingUp, DollarSign, Users, Target, Rocket, ChevronDown, ChevronUp,
  Info, ArrowRight, CheckCircle, Clock, Mail, Phone, Linkedin, Globe,
  Briefcase, UserCheck, UserPlus, Layers, Calendar, Building2, Star,
  Zap, BarChart3, CloudOff, RefreshCw, ShieldCheck, Sparkles,
  AlertTriangle, Shield, Eye, RotateCcw,
} from "lucide-react";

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

function ScoreBar({ score, maxScore = 100, color = "bg-primary" }: { score: number; maxScore?: number; color?: string }) {
  const pct = maxScore > 0 ? Math.min((score / maxScore) * 100, 100) : 0;
  return (
    <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${value.toLocaleString()}`;
}

function AccountRow({ acc, index, tierId }: { acc: any; index: number; tierId: number }) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const sb = acc.scoreBreakdown;
  return (
    <div className="text-xs py-1.5 border-b border-dashed last:border-0" data-testid={`row-account-${tierId}-${index}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-medium truncate max-w-[140px]">{acc.name}</span>
          <span className="text-muted-foreground text-[10px] shrink-0">{acc.country}</span>
          {acc.tierSource === "file" && (
            <span className="text-[8px] px-1 py-0.5 rounded bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300 shrink-0" data-testid={`badge-source-file-${tierId}-${index}`}>
              Source: {acc.sourceTier}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-muted-foreground">{acc.industry}</span>
          {acc.revenue > 0 && <span className="text-[10px] text-emerald-600">{formatRevenue(acc.revenue)}</span>}
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="font-bold hover:text-primary cursor-pointer inline-flex items-center gap-0.5"
            data-testid={`btn-score-${tierId}-${index}`}
          >
            {acc.score}
            <Info className="w-2.5 h-2.5 text-muted-foreground" />
          </button>
        </div>
      </div>
      {showBreakdown && sb && (
        <div className="mt-1.5 p-2 rounded bg-muted/50 text-[10px] space-y-0.5" data-testid={`breakdown-${tierId}-${index}`}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
            {sb.migrationScore > 0 && <div className="flex justify-between"><span>Migration Target</span><span className="font-bold">+{sb.migrationScore}</span></div>}
            {sb.managedSvcScore > 0 && <div className="flex justify-between"><span>Managed Services</span><span className="font-bold">+{sb.managedSvcScore}</span></div>}
            {sb.sapIBScore > 0 && <div className="flex justify-between"><span>SAP Install Base</span><span className="font-bold">+{sb.sapIBScore}</span></div>}
            {sb.nttCustomerScore > 0 && <div className="flex justify-between"><span>NTT Customer</span><span className="font-bold">+{sb.nttCustomerScore}</span></div>}
            <div className="flex justify-between"><span>Revenue (log)</span><span className="font-bold">+{sb.revenueScore}</span></div>
            <div className="flex justify-between"><span>Industry ({sb.industryMatched || "Other"})</span><span className="font-bold">+{sb.industryScore}</span></div>
            <div className="flex justify-between"><span>Country</span><span className="font-bold">+{sb.countryScore}</span></div>
          </div>
          <div className="border-t pt-0.5 mt-0.5 flex justify-between font-bold">
            <span>Total Computed Score</span>
            <span>{sb.totalScore}</span>
          </div>
          {acc.tierSource === "file" && (
            <div className="text-violet-600 dark:text-violet-400 mt-0.5">Tier assigned from source file ({acc.sourceTier}), not computed score</div>
          )}
        </div>
      )}
    </div>
  );
}

const TIER_COLORS: Record<string, { bg: string; border: string; text: string; badge: string; bar: string }> = {
  Strategic: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    text: "text-emerald-700 dark:text-emerald-300",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    bar: "bg-emerald-500",
  },
  Growth: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
    text: "text-blue-700 dark:text-blue-300",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    bar: "bg-blue-500",
  },
  Nurture: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    text: "text-amber-700 dark:text-amber-300",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    bar: "bg-amber-500",
  },
};

const STEP_ICONS = [Target, Mail, Users, Layers, Briefcase, CheckCircle];

export default function GTMPlan() {
  const { data, isLoading } = useQuery<any>({ queryKey: ["/api/gtm-plan"] });
  const [expandedTier, setExpandedTier] = useState<string | null>(null);
  const [expandedCountry, setExpandedCountry] = useState<string | null>(null);
  const [activeTrack, setActiveTrack] = useState<"existingCustomer" | "netNew">("existingCustomer");
  const [selectedFY, setSelectedFY] = useState<string | null>("FY26");

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="gtm-plan-loading">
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

  const { tiers, amsUpsell, countryPlays, salesEffort, outreachPlaybook, annualSummary, quarterlyWaterfall, roi, winLossAnalysis, summary } = data;

  return (
    <div className="p-6 space-y-8" data-testid="gtm-plan-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">Go-to-Market Plan</h1>
        <p className="text-sm text-muted-foreground mt-1">
          How NTT DATA captures the $447.9M influenceable SAP services revenue — account tiering, AMS upsell, country plays, sales effort, and outreach playbook
          {summary.competitorsExcluded > 0 && (
            <span className="ml-2 text-xs text-amber-600">({summary.competitorsExcluded} IT competitors excluded)</span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="stat-influenceable">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Influenceable Market</p>
                <p className="text-2xl font-semibold" data-testid="text-influenceable">${summary.influenceableMarketM}M</p>
                <p className="text-xs text-muted-foreground mt-1">Total addressable opportunity</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-pipeline">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">3-Year Pipeline</p>
                <p className="text-2xl font-semibold text-blue-600" data-testid="text-pipeline">${summary.threeYearPipelineM}M</p>
                <p className="text-xs text-muted-foreground mt-1">Y1: ${summary.totalPipelineM}M ({summary.blendedWinRatePct}% WR)</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-blue-500/10 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-revenue">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">3-Year Revenue</p>
                <p className="text-2xl font-semibold text-emerald-600" data-testid="text-expected-revenue">${summary.threeYearRevenueM}M</p>
                <p className="text-xs text-muted-foreground mt-1">Y1: ${summary.expectedRevenueY1M}M</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-emerald-500/10 flex items-center justify-center shrink-0">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-accounts">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Target Accounts</p>
                <p className="text-2xl font-semibold" data-testid="text-target-accounts">{summary.totalAccounts}</p>
                <p className="text-xs text-muted-foreground mt-1">{summary.totalProspectAccounts} prospects + {summary.totalAmsAccounts} AMS upsell</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-900 p-4" data-testid="pipeline-market-explainer">
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <div className="space-y-2 text-sm">
            <p className="font-medium text-blue-900 dark:text-blue-300">Pipeline vs. Influenceable Market</p>
            <p className="text-muted-foreground">
              The <span className="font-medium text-foreground">${summary.influenceableMarketM}M</span> influenceable market is the total addressable opportunity across all 4 countries. 
              Y1 pipeline of <span className="font-medium text-foreground">${summary.totalPipelineM}M</span> reflects realistic penetration rates — only ~15% of Tier 1 strategic accounts are actively pursued in Year 1, with smaller deal sizes for Tier 2/3. 
              As penetration grows (15% → 25% → 35%), the 3-year pipeline reaches <span className="font-medium text-foreground">${summary.threeYearPipelineM}M</span>.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 rounded-full bg-primary/70" style={{ width: "120px" }} />
                <span className="text-xs text-muted-foreground whitespace-nowrap">${summary.influenceableMarketM}M TAM</span>
              </div>
              <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 rounded-full bg-blue-500" style={{ width: `${summary.influenceableMarketM > 0 ? Math.round((summary.totalPipelineM / summary.influenceableMarketM) * 120) : 0}px` }} />
                <span className="text-xs text-muted-foreground whitespace-nowrap">${summary.totalPipelineM}M Y1 Pipeline ({summary.influenceableMarketM > 0 ? Math.round((summary.totalPipelineM / summary.influenceableMarketM) * 100) : 0}%)</span>
              </div>
              <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 rounded-full bg-emerald-500" style={{ width: `${summary.influenceableMarketM > 0 ? Math.round((summary.expectedRevenueY1M / summary.influenceableMarketM) * 120) : 0}px` }} />
                <span className="text-xs text-muted-foreground whitespace-nowrap">${summary.expectedRevenueY1M}M Y1 Revenue ({summary.influenceableMarketM > 0 ? Math.round((summary.expectedRevenueY1M / summary.influenceableMarketM) * 100) : 0}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Account Tiering</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          {summary.totalProspectAccounts} SAP LE prospects segmented into 3 tiers by opportunity score. Each tier has a different sales motion, deal size, and win rate assumption.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {tiers.map((tier: any, i: number) => {
            const colors = TIER_COLORS[tier.tier] || TIER_COLORS.Nurture;
            const isExpanded = expandedTier === tier.tier;
            return (
              <Card key={tier.tier} className={`${colors.border} border-2`} data-testid={`card-tier-${i}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-sm font-bold ${colors.badge}`}>
                        Tier {i + 1}
                      </span>
                      <span className="font-medium">{tier.tier}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Score {tier.scoreRange}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className={`p-2.5 rounded-md ${colors.bg}`}>
                      <p className="text-[10px] text-muted-foreground">Accounts</p>
                      <p className={`text-xl font-bold ${colors.text}`} data-testid={`text-tier-count-${i}`}>{tier.count}</p>
                    </div>
                    <div className={`p-2.5 rounded-md ${colors.bg}`}>
                      <p className="text-[10px] text-muted-foreground">Y1 Pipeline</p>
                      <FormulaPopover formula={tier.formula}>
                        <p className={`text-xl font-bold ${colors.text}`} data-testid={`text-tier-pipeline-${i}`}>
                          ${tier.y1PipelineM != null ? tier.y1PipelineM : tier.pipelinePotentialM}M
                        </p>
                      </FormulaPopover>
                      {tier.penetrationRateY1Pct && (
                        <p className="text-[9px] text-muted-foreground mt-0.5">{tier.penetrationRateY1Pct}% pen · {tier.activeAccountsY1} active</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs mb-3">
                    <div className="flex justify-between"><span className="text-muted-foreground">Approach</span><span className="font-medium">{tier.approach}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Deal Size</span><span className="font-medium">{tier.dealSizeRange}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Sales Cycle</span><span className="font-medium">{tier.cycleMonths} months</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Avg Score</span><span className="font-medium">{tier.avgScore}</span></div>
                  </div>

                  <div className="flex gap-2 text-xs mb-3">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                      <UserCheck className="w-3 h-3" />{tier.existingCustomers} existing
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                      <UserPlus className="w-3 h-3" />{tier.netNew} net new
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                      <ArrowRight className="w-3 h-3" />{tier.migrationTargets} migration
                    </span>
                  </div>

                  <p className="text-[10px] text-muted-foreground mb-3">{tier.motion}</p>

                  <button
                    onClick={() => setExpandedTier(isExpanded ? null : tier.tier)}
                    className="text-xs text-primary flex items-center gap-1 hover:underline"
                    data-testid={`btn-expand-tier-${i}`}
                  >
                    {isExpanded ? "Hide" : "Show"} top accounts & details
                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t space-y-3" data-testid={`detail-tier-${i}`}>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-medium">Top Accounts</p>
                          {tier.tierAssignmentMethod && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">{tier.tierAssignmentMethod}</span>
                          )}
                        </div>
                        <div className="space-y-1">
                          {tier.topAccounts.map((acc: any, j: number) => (
                            <AccountRow key={j} acc={acc} index={j} tierId={i} />
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1">Top Industries</p>
                        <div className="flex flex-wrap gap-1">
                          {tier.topIndustries.map((ind: any) => (
                            <span key={ind.name} className="text-[10px] px-1.5 py-0.5 rounded bg-muted">{ind.name} ({ind.count})</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1">Country Split</p>
                        <div className="flex flex-wrap gap-1">
                          {tier.countryBreakdown.map((cb: any) => (
                            <span key={cb.country} className="text-[10px] px-1.5 py-0.5 rounded bg-muted">{cb.country} ({cb.count})</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="mt-4" data-testid="card-tier-summary">
          <CardContent className="p-4">
            <div className="flex items-center gap-6 flex-wrap">
              {tiers.map((tier: any, i: number) => {
                const colors = TIER_COLORS[tier.tier] || TIER_COLORS.Nurture;
                const pct = Math.round(tier.count / summary.totalProspectAccounts * 100);
                return (
                  <div key={tier.tier} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-sm ${colors.bar}`} />
                    <span className="text-xs">{tier.tier}: {tier.count} ({pct}%)</span>
                    <span className="text-xs font-bold">${tier.y1PipelineM != null ? tier.y1PipelineM : tier.pipelinePotentialM}M</span>
                  </div>
                );
              })}
              <div className="ml-auto text-xs text-muted-foreground">
                {summary.totalProspectAccounts} prospect accounts → ${summary.prospectPipelineM}M pipeline
              </div>
            </div>
          </CardContent>
        </Card>

        {data?.auditSummary && (
          <Card className="mt-4 border-slate-300 dark:border-slate-700" data-testid="card-audit-summary">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-slate-600" />
                <p className="text-sm font-medium">Tier Methodology & Audit Trail</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">Scoring Formula</p>
                  <p className="text-[10px] text-muted-foreground mb-2">{data.auditSummary.scoringFormula.description}</p>
                  <div className="space-y-0.5">
                    {data.auditSummary.scoringFormula.components.map((c: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-[10px]">
                        <span className="w-6 text-right font-bold text-primary">{typeof c.weight === 'number' ? `+${c.weight}` : c.weight}</span>
                        <span className="font-medium">{c.name}</span>
                        <span className="text-muted-foreground truncate">{c.condition}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">Tier Distribution by Country</p>
                  <div className="space-y-2">
                    {Object.entries(data.auditSummary.tierAssignment).map(([key, val]: [string, any]) => (
                      <div key={key} className="text-[10px]">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium capitalize">{key.replace('_', '/')}</span>
                          {val.method.includes("Source file") && (
                            <span className="px-1 py-0.5 rounded bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300 text-[8px]">Source File</span>
                          )}
                          {!val.method.includes("Source file") && (
                            <span className="px-1 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[8px]">Computed</span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <span className="text-emerald-600">T1: {val.distribution.strategic}</span>
                          <span className="text-blue-600">T2: {val.distribution.growth}</span>
                          <span className="text-amber-600">T3: {val.distribution.nurture}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t">
                    <p className="text-[10px] font-medium text-muted-foreground mb-1 uppercase tracking-wider">Pipeline Formulas</p>
                    <div className="space-y-0.5 text-[9px] font-mono text-muted-foreground">
                      <p>{data.auditSummary.pipelineFormulas.tier1}</p>
                      <p>{data.auditSummary.pipelineFormulas.tier2}</p>
                      <p>{data.auditSummary.pipelineFormulas.tier3}</p>
                      <p>{data.auditSummary.pipelineFormulas.ams}</p>
                      <p className="font-bold text-foreground">{data.auditSummary.pipelineFormulas.total}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {amsUpsell && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <RefreshCw className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-medium">AMS Upsell Opportunity</h2>
            <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-[10px]">Warm Leads</Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            {amsUpsell.totalAccounts} existing NTT DATA managed services customers in focus countries — already have a relationship, significantly higher win rates for upsell.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="border-purple-200 dark:border-purple-800 border-2 lg:col-span-2" data-testid="card-ams-upsell">
              <CardContent className="p-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="p-2.5 rounded-md bg-purple-50 dark:bg-purple-900/20">
                    <p className="text-[10px] text-muted-foreground">AMS Accounts</p>
                    <p className="text-xl font-bold text-purple-700 dark:text-purple-300" data-testid="text-ams-count">{amsUpsell.totalAccounts}</p>
                  </div>
                  <div className="p-2.5 rounded-md bg-purple-50 dark:bg-purple-900/20">
                    <p className="text-[10px] text-muted-foreground">Not on Cloud</p>
                    <p className="text-xl font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1">
                      <CloudOff className="w-4 h-4" />{amsUpsell.notOnCloud}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-md bg-purple-50 dark:bg-purple-900/20">
                    <p className="text-[10px] text-muted-foreground">Upsell Pipeline</p>
                    <FormulaPopover formula={amsUpsell.formula}>
                      <p className="text-xl font-bold text-purple-700 dark:text-purple-300" data-testid="text-ams-pipeline">${amsUpsell.pipelineM}M</p>
                    </FormulaPopover>
                  </div>
                  <div className="p-2.5 rounded-md bg-purple-50 dark:bg-purple-900/20">
                    <p className="text-[10px] text-muted-foreground">Expected Rev (45% WR)</p>
                    <p className="text-xl font-bold text-emerald-600" data-testid="text-ams-revenue">${amsUpsell.expectedRevenueM}M</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-medium mb-2">Upsell Opportunities</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    {amsUpsell.upsellOpportunities.map((opp: string, i: number) => (
                      <div key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <Zap className="w-3 h-3 text-purple-500 shrink-0 mt-0.5" />
                        <span>{opp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-xs font-medium mb-2">Country Breakdown</p>
                  <div className="flex flex-wrap gap-2">
                    {amsUpsell.countryBreakdown.map((cb: any) => (
                      <div key={cb.country} className="px-2.5 py-1.5 rounded bg-muted/50 text-xs">
                        <span className="font-medium">{cb.country}</span>
                        <span className="text-muted-foreground ml-1">{cb.count} accounts</span>
                        {cb.notOnCloud > 0 && <span className="text-purple-600 ml-1">({cb.notOnCloud} not on cloud)</span>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                    <ShieldCheck className="w-3 h-3" />{amsUpsell.matchedSapIB} in SAP IB
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                    <UserCheck className="w-3 h-3" />{amsUpsell.nttUnique} NTT-unique
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted">
                    <DollarSign className="w-3 h-3" />Avg deal ${ amsUpsell.avgDealSizeK}K
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-purple-200 dark:border-purple-800" data-testid="card-ams-top-targets">
              <CardContent className="p-5">
                <p className="text-xs font-medium mb-3">Top AMS Upsell Targets</p>
                <div className="space-y-1.5">
                  {amsUpsell.topTargets.map((t: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-dashed last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] text-muted-foreground w-4">{i + 1}.</span>
                        <span className="font-medium truncate max-w-[120px]">{t.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-muted-foreground">{t.country}</span>
                        {t.contractValueK > 0 && <span className="text-[10px] text-emerald-600">${t.contractValueK}K</span>}
                        {t.moveToCloud === "No" && <CloudOff className="w-3 h-3 text-purple-500" />}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground mt-3">Ranked by existing AMS contract value. <CloudOff className="w-3 h-3 inline text-purple-500" /> = not yet on cloud</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Country GTM Plays</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Each country gets a tailored go-to-market play based on its prospect mix, existing customer base, and AMS footprint.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {countryPlays.map((cp: any, i: number) => {
            const isExpanded = expandedCountry === cp.country;
            return (
              <Card key={cp.country} data-testid={`card-country-play-${i}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium flex items-center gap-2" data-testid={`text-country-name-${i}`}>
                        {cp.country}
                        <Badge variant="outline" className="text-[10px]">{cp.playName}</Badge>
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{cp.leadOffering}</p>
                    </div>
                    <FormulaPopover formula={cp.formula}>
                      <span className="text-lg font-bold text-emerald-600" data-testid={`text-country-pipeline-${i}`}>${cp.pipelineM}M</span>
                    </FormulaPopover>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-3 text-center">
                    <div className="p-2 rounded bg-muted/50">
                      <p className="text-[10px] text-muted-foreground">Accounts</p>
                      <p className="text-sm font-bold">{cp.totalAccounts}</p>
                    </div>
                    <div className="p-2 rounded bg-emerald-50 dark:bg-emerald-900/20">
                      <p className="text-[10px] text-muted-foreground">Tier 1</p>
                      <p className="text-sm font-bold text-emerald-600">{cp.tier1Count}</p>
                    </div>
                    <div className="p-2 rounded bg-blue-50 dark:bg-blue-900/20">
                      <p className="text-[10px] text-muted-foreground">Tier 2</p>
                      <p className="text-sm font-bold text-blue-600">{cp.tier2Count}</p>
                    </div>
                    <div className="p-2 rounded bg-amber-50 dark:bg-amber-900/20">
                      <p className="text-[10px] text-muted-foreground">Tier 3</p>
                      <p className="text-sm font-bold text-amber-600">{cp.tier3Count}</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-[10px] font-medium text-muted-foreground mb-1">Quarterly Pipeline Targets</p>
                    <div className="grid grid-cols-4 gap-1">
                      {["q1", "q2", "q3", "q4"].map((q, qi) => (
                        <div key={q} className="text-center">
                          <p className="text-[10px] text-muted-foreground">Q{qi + 1}</p>
                          <p className="text-xs font-bold">${cp.quarterlyTargets[q]}M</p>
                          <ScoreBar score={cp.quarterlyTargets[q]} maxScore={cp.pipelineM * 0.35} color="bg-primary" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-muted-foreground mb-3">
                    <div className="flex justify-between"><span>Migration Targets</span><span className="font-medium text-foreground">{cp.migrationTargets}</span></div>
                    <div className="flex justify-between"><span>Existing Customers</span><span className="font-medium text-foreground">{cp.existingCustomers}</span></div>
                    <div className="flex justify-between"><span>AMS Accounts</span><span className="font-medium text-foreground">{cp.amsAccounts}</span></div>
                    <div className="flex justify-between"><span>Expected Revenue</span><span className="font-medium text-emerald-600">${cp.expectedRevenueM}M</span></div>
                  </div>

                  {cp.attackPlans && cp.attackPlans.length > 0 && (
                    <div className="mb-3" data-testid={`attack-plans-${i}`}>
                      <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Attack Plan by Demand Area</p>
                      <div className="space-y-2">
                        {cp.attackPlans.map((ap: any, ai: number) => {
                          const isAI = ap.demandArea.includes("AI");
                          const urgencyColor = ap.urgency === "Critical" ? "text-red-600 bg-red-50 dark:bg-red-900/20" : ap.urgency === "High" ? "text-amber-600 bg-amber-50 dark:bg-amber-900/20" : "text-blue-600 bg-blue-50 dark:bg-blue-900/20";
                          return (
                            <div key={ap.demandArea} className={`rounded-lg border p-3 ${isAI ? "border-purple-200 dark:border-purple-800 bg-purple-50/30 dark:bg-purple-900/10" : ""}`} data-testid={`attack-plan-${i}-${ai}`}>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-1.5">
                                  {isAI && <Sparkles className="w-3.5 h-3.5 text-purple-500" />}
                                  <span className="text-xs font-semibold">{ap.demandArea}</span>
                                  <Badge className={`text-[9px] h-4 ${urgencyColor}`}>{ap.urgency}</Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-muted-foreground">{ap.marketGrowthPct}% CAGR</span>
                                  {ap.estimatedPipelineM > 0 && <span className="text-xs font-bold text-emerald-600">${ap.estimatedPipelineM}M</span>}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                  <div className={`h-1.5 rounded-full ${isAI ? "bg-purple-500" : "bg-primary"}`} style={{ width: `${ap.demandIntensity}%` }} />
                                </div>
                                <span className="text-[10px] font-medium w-6 text-right">{ap.demandIntensity}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="p-2 rounded bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">Tier 1 Strategic</span>
                                    <span className="text-[10px] font-bold text-emerald-600">{ap.tier1Targets}</span>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground leading-tight">{ap.tier1Tactic}</p>
                                </div>
                                <div className="p-2 rounded bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400">Tier 2 Growth</span>
                                    <span className="text-[10px] font-bold text-blue-600">{ap.tier2Targets}</span>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground leading-tight">{ap.tier2Tactic}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setExpandedCountry(isExpanded ? null : cp.country)}
                    className="text-xs text-primary flex items-center gap-1 hover:underline"
                    data-testid={`btn-expand-country-${i}`}
                  >
                    {isExpanded ? "Hide" : "Show"} priority targets & play details
                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t space-y-2" data-testid={`detail-country-${i}`}>
                      <div>
                        <p className="text-xs font-medium mb-1">Sales Motion</p>
                        <p className="text-xs text-muted-foreground">{cp.primaryMotion}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1">Priority Targets</p>
                        <div className="space-y-1">
                          {cp.topTargets.map((t: any, j: number) => (
                            <div key={j} className="flex items-center justify-between text-xs py-1 border-b border-dashed last:border-0">
                              <span className="font-medium truncate max-w-[160px]">{t.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-muted-foreground">{t.industry}</span>
                                <Badge variant={t.relationship === "Existing Customer" ? "default" : "outline"} className="text-[10px] h-4">
                                  {t.relationship === "Existing Customer" ? "Customer" : "New"}
                                </Badge>
                                <span className="font-bold">{t.score}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {winLossAnalysis && winLossAnalysis.totalLosses > 0 && (() => {
        const wl = winLossAnalysis;
        const categoryColors: Record<string, string> = {
          "Pricing": "bg-red-500",
          "Capability": "bg-amber-500",
          "Relationships": "bg-blue-500",
          "Timeline": "bg-purple-500",
          "Proposal Quality": "bg-orange-500",
          "Customer Decision": "bg-slate-400",
          "Platform Change": "bg-cyan-500",
          "Capability & Relationships": "bg-amber-400",
          "Capability & Proposal Quality": "bg-amber-400",
          "Pricing & Proposal Quality": "bg-red-400",
          "Pricing & Relationships": "bg-red-400",
          "Other": "bg-gray-400",
          "Unknown": "bg-gray-300",
        };
        const maxCatCount = Math.max(...wl.lossCategories.map((c: any) => c.count), 1);
        const knownCategories = wl.lossCategories.filter((c: any) => c.category !== "Unknown");
        return (
          <div data-testid="win-loss-analysis-section">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-medium">Win/Loss Analysis</h2>
              <Badge variant="outline" className="text-[10px]">{wl.dateRange}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Analysis of {wl.totalLosses} lost deals across {wl.countriesAnalyzed.length} APAC markets. Understanding why we lose helps sharpen GTM tactics and improve win rates.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] text-muted-foreground">Deals Analyzed</p>
                  <p className="text-2xl font-bold" data-testid="text-wl-total-losses">{wl.totalLosses}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] text-muted-foreground">Total TCV Lost</p>
                  <p className="text-2xl font-bold text-red-600" data-testid="text-wl-tcv">${wl.totalTCVM}M</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] text-muted-foreground">Predictable Losses</p>
                  <p className="text-2xl font-bold text-amber-600" data-testid="text-wl-predictable">{wl.predictability.predictablePct}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] text-muted-foreground">Recovery Targets</p>
                  <p className="text-2xl font-bold text-emerald-600" data-testid="text-wl-recovery">{wl.postLossTargets.length}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Card data-testid="card-loss-categories">
                <CardContent className="p-5">
                  <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-muted-foreground" />
                    Why We Lose — Category Breakdown
                  </h3>
                  <div className="space-y-2">
                    {knownCategories.map((cat: any, ci: number) => (
                      <div key={cat.category} data-testid={`loss-category-${ci}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium">{cat.category}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">{cat.count} deals</span>
                            <span className="text-xs font-bold">{cat.pct}%</span>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${categoryColors[cat.category] || "bg-gray-400"}`}
                            style={{ width: `${(cat.count / maxCatCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-country-losses">
                <CardContent className="p-5">
                  <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    Losses by Market
                  </h3>
                  <div className="space-y-3">
                    {wl.countryLosses.map((cl: any, cli: number) => {
                      const maxCount = Math.max(...wl.countryLosses.map((c: any) => c.count), 1);
                      return (
                        <div key={cl.country} data-testid={`country-loss-${cli}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium">{cl.country}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] text-muted-foreground">{cl.count} deals</span>
                              <span className="text-xs font-bold text-red-600">${cl.tcvM}M</span>
                            </div>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div className="h-2 rounded-full bg-red-400" style={{ width: `${(cl.count / maxCount) * 100}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-3 border-t">
                    <h4 className="text-xs font-medium mb-2 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
                      Service Line Losses
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {wl.lobLosses.slice(0, 6).map((lob: any, li: number) => (
                        <div key={lob.lob} className="flex items-center justify-between p-2 rounded bg-muted/50" data-testid={`lob-loss-${li}`}>
                          <span className="text-[10px]">{lob.lob}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-muted-foreground">{lob.count}</span>
                            <span className="text-[10px] font-bold">{lob.pct}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {wl.postLossTargets.length > 0 && (
              <Card className="mb-4" data-testid="card-post-loss-recovery">
                <CardContent className="p-5">
                  <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-emerald-500" />
                    Post-Loss Recovery Targets
                    <Badge variant="outline" className="text-[10px]">{wl.postLossTargets.length} accounts</Badge>
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    These accounts were lost on consulting/implementation but can be re-engaged for AMS, BTP, Data, or other services.
                  </p>
                  <div className="space-y-2">
                    {wl.postLossTargets.map((t: any, ti: number) => (
                      <div key={ti} className="flex items-center justify-between py-2 px-3 rounded bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30" data-testid={`recovery-target-${ti}`}>
                        <div>
                          <span className="text-xs font-medium">{t.accountName}</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[9px] h-4">{t.country}</Badge>
                            <span className="text-[10px] text-muted-foreground">Lost: {t.originalLOB}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground max-w-[200px] truncate">{t.postLossOpportunity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {wl.gtmImplications.length > 0 && (
              <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10" data-testid="card-gtm-implications">
                <CardContent className="p-5">
                  <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-amber-600" />
                    GTM Implications
                  </h3>
                  <div className="space-y-2">
                    {wl.gtmImplications.map((imp: string, ii: number) => (
                      <div key={ii} className="flex items-start gap-2 text-xs" data-testid={`gtm-implication-${ii}`}>
                        <ArrowRight className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">{imp}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );
      })()}

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Sales Effort Model</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Resource planning based on account tiering. Ratios: 1 AE per 8 strategic accounts, 1 per 15 growth; 1 SA per 10 strategic, 1 per 25 other; 1 BDR per 20-30 accounts.
        </p>

        <Card data-testid="card-sales-effort">
          <ScrollArea className="w-full">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium text-muted-foreground">Role</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Headcount</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Avg Cost</th>
                    <th className="text-center p-3 font-medium text-muted-foreground">Total Cost</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Rationale</th>
                  </tr>
                </thead>
                <tbody>
                  {salesEffort.roles.map((role: any, i: number) => (
                    <tr key={role.role} className="border-b" data-testid={`row-role-${i}`}>
                      <td className="p-3 font-medium">{role.role}</td>
                      <td className="p-3 text-center font-bold text-primary">{role.count}</td>
                      <td className="p-3 text-center">${role.avgCostK}K</td>
                      <td className="p-3 text-center font-medium">${role.totalCostK}K</td>
                      <td className="p-3 text-xs text-muted-foreground max-w-xs">{role.rationale}</td>
                    </tr>
                  ))}
                  <tr className="bg-muted/30 font-medium">
                    <td className="p-3">Total</td>
                    <td className="p-3 text-center font-bold text-primary">{salesEffort.totalHeadcount}</td>
                    <td className="p-3 text-center">-</td>
                    <td className="p-3 text-center">
                      <FormulaPopover formula={salesEffort.formula}>
                        <span className="font-bold">${salesEffort.totalInvestmentK}K</span>
                      </FormulaPopover>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">Revenue per AE: ${salesEffort.revenuePerAEM}M</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Card>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Mail className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Customer Outreach Playbook</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Step-by-step outreach sequences for existing customers (expand wallet share) and net new names (acquire new logos).
        </p>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTrack("existingCustomer")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTrack === "existingCustomer" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            data-testid="btn-track-expand"
          >
            <UserCheck className="w-4 h-4 inline mr-1.5" />
            Expand ({outreachPlaybook.existingCustomer.targetCount} accounts)
          </button>
          <button
            onClick={() => setActiveTrack("netNew")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTrack === "netNew" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            data-testid="btn-track-acquire"
          >
            <UserPlus className="w-4 h-4 inline mr-1.5" />
            Acquire ({outreachPlaybook.netNew.targetCount} accounts)
          </button>
        </div>

        <Card data-testid="card-outreach-playbook">
          <CardContent className="p-5">
            <h3 className="text-sm font-medium mb-4">{outreachPlaybook[activeTrack].label}</h3>
            <div className="space-y-0">
              {outreachPlaybook[activeTrack].steps.map((step: any, i: number) => {
                const StepIcon = STEP_ICONS[i] || CheckCircle;
                const isLast = i === outreachPlaybook[activeTrack].steps.length - 1;
                return (
                  <div key={step.step} className="flex gap-4" data-testid={`step-${activeTrack}-${i}`}>
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <StepIcon className="w-4 h-4 text-primary" />
                      </div>
                      {!isLast && <div className="w-0.5 h-full bg-border min-h-[40px]" />}
                    </div>
                    <div className={`pb-6 flex-1 ${isLast ? "" : ""}`}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">Step {step.step}: {step.name}</span>
                        <Badge variant="outline" className="text-[10px]">{step.week}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{step.channel}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{step.action}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{step.duration}</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{step.owner}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">3-Year Pipeline Roadmap</h2>
          <Badge variant="outline" className="text-[10px]">FY26–FY28 (Apr '26 – Mar '29)</Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Pipeline generation and revenue trajectory across 3 fiscal years. NTT DATA FY starts April. Win rates and market presence grow as the team scales and proven plays expand.
        </p>

        {annualSummary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" data-testid="annual-summary">
            {annualSummary.map((fy: any, i: number) => {
              const colors = i === 0 ? "border-blue-200 dark:border-blue-800" : i === 1 ? "border-emerald-200 dark:border-emerald-800" : "border-purple-200 dark:border-purple-800";
              const textColor = i === 0 ? "text-blue-600" : i === 1 ? "text-emerald-600" : "text-purple-600";
              const bgColor = i === 0 ? "bg-blue-50 dark:bg-blue-900/20" : i === 1 ? "bg-emerald-50 dark:bg-emerald-900/20" : "bg-purple-50 dark:bg-purple-900/20";
              return (
                <Card key={fy.year} className={`border-2 ${colors}`} data-testid={`card-fy-${i}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className={`text-lg font-bold ${textColor}`}>{fy.year}</span>
                        <p className="text-[10px] text-muted-foreground">{fy.period}</p>
                      </div>
                      <Badge className={`${bgColor} ${textColor} text-[10px]`}>{fy.theme}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className={`p-2 rounded ${bgColor} text-center`}>
                        <p className="text-[10px] text-muted-foreground">Pipeline</p>
                        <p className={`text-lg font-bold ${textColor}`}>${fy.pipelineM}M</p>
                      </div>
                      <div className={`p-2 rounded ${bgColor} text-center`}>
                        <p className="text-[10px] text-muted-foreground">Revenue</p>
                        <p className="text-lg font-bold text-emerald-600">${fy.revenueM}M</p>
                      </div>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between"><span className="text-muted-foreground">Win Rate</span><span className="font-medium">{fy.winRatePct}%</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Headcount</span><span className="font-medium">{fy.headcount}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Investment</span><span className="font-medium">${fy.investmentK}K</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Market (${ fy.marketM}M)</span><span className="font-medium">{fy.marketCapturePct}% capture</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Growth</span><span className={`font-medium ${textColor}`}>{fy.pipelineGrowth}</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card data-testid="chart-quarterly-pipeline">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Quarterly Pipeline & Revenue (FY26–FY28)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={quarterlyWaterfall}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="quarter" tick={{ fontSize: 9 }} className="fill-muted-foreground" angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v: number) => `$${v}M`} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }} formatter={(value: number) => [`$${value}M`, ""]} />
                    <Bar dataKey="pipelineTargetM" name="Pipeline" fill="hsl(211, 100%, 45%)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="expectedCloseM" name="Revenue" fill="hsl(150, 60%, 40%)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="chart-cumulative-revenue">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">3-Year Cumulative Trajectory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={quarterlyWaterfall}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="quarter" tick={{ fontSize: 9 }} className="fill-muted-foreground" angle={-35} textAnchor="end" height={50} />
                    <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v: number) => `$${v}M`} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }} formatter={(value: number) => [`$${value}M`, ""]} />
                    <Area type="monotone" dataKey="cumulativeRevenueM" name="Cumulative Revenue" stroke="hsl(150, 60%, 40%)" fill="hsl(150, 60%, 40%)" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="cumulativePipelineM" name="Cumulative Pipeline" stroke="hsl(211, 100%, 45%)" fill="hsl(211, 100%, 45%)" fillOpacity={0.1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-4">
          <div className="flex gap-2 mb-3">
            {(annualSummary || []).map((fy: any) => (
              <button
                key={fy.year}
                onClick={() => setSelectedFY(selectedFY === fy.year ? null : fy.year)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${selectedFY === fy.year ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                data-testid={`btn-fy-${fy.year}`}
              >
                {fy.year} ({fy.period})
              </button>
            ))}
          </div>
          {selectedFY && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3" data-testid={`quarters-${selectedFY}`}>
              {quarterlyWaterfall.filter((q: any) => q.fiscalYear === selectedFY).map((q: any, i: number) => (
                <Card key={q.quarter} data-testid={`card-quarter-${q.quarter.replace(/\s/g, "-")}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{q.quarter}</span>
                      <Badge variant="outline" className="text-[10px]">{q.focus}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2 text-center">
                      <div className="p-1.5 rounded bg-blue-50 dark:bg-blue-900/20">
                        <p className="text-[10px] text-muted-foreground">Pipeline</p>
                        <p className="text-sm font-bold text-blue-600">${q.pipelineTargetM}M</p>
                      </div>
                      <div className="p-1.5 rounded bg-emerald-50 dark:bg-emerald-900/20">
                        <p className="text-[10px] text-muted-foreground">Revenue</p>
                        <p className="text-sm font-bold text-emerald-600">${q.expectedCloseM}M</p>
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      {q.keyActivities.map((act: string, j: number) => (
                        <div key={j} className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
                          <CheckCircle className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-medium">Investment vs Return</h2>
        </div>

        <Card data-testid="card-roi">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground mb-3">Year 1 (FY26)</p>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 text-center mb-4">
              <div className="p-3 rounded-md bg-muted/50">
                <p className="text-xs text-muted-foreground">GTM Investment</p>
                <p className="text-xl font-bold" data-testid="text-investment">${roi.totalInvestmentK}K</p>
                <p className="text-[10px] text-muted-foreground">{salesEffort.totalHeadcount} headcount</p>
              </div>
              <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-900/20">
                <p className="text-xs text-muted-foreground">Y1 Pipeline</p>
                <p className="text-xl font-bold text-blue-600" data-testid="text-total-pipeline">${roi.totalPipelineM}M</p>
                <p className="text-[10px] text-muted-foreground">{summary.totalAccounts} accounts</p>
              </div>
              <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-900/20">
                <p className="text-xs text-muted-foreground">Y1 Revenue</p>
                <p className="text-xl font-bold text-emerald-600" data-testid="text-roi-revenue">${roi.expectedRevenueY1M}M</p>
                <p className="text-[10px] text-muted-foreground">{summary.blendedWinRatePct}% win rate</p>
              </div>
              <div className="p-3 rounded-md bg-primary/5">
                <p className="text-xs text-muted-foreground">Y1 ROI</p>
                <p className="text-xl font-bold text-primary" data-testid="text-roi-pct">{roi.roiPct}%</p>
                <p className="text-[10px] text-muted-foreground">Year 1 return</p>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <p className="text-xs text-muted-foreground">Pipeline:Investment</p>
                <p className="text-xl font-bold">{roi.pipelineToInvestmentRatio}x</p>
                <p className="text-[10px] text-muted-foreground">Y1 ratio</p>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <p className="text-xs text-muted-foreground">Revenue/Head</p>
                <p className="text-xl font-bold">${roi.revenuePerHeadK}K</p>
                <p className="text-[10px] text-muted-foreground">Per team member</p>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <p className="text-xs text-muted-foreground">Market Capture</p>
                <p className="text-xl font-bold">{roi.marketCaptureTargetPct}%</p>
                <p className="text-[10px] text-muted-foreground">Of $447.9M influenceable</p>
              </div>
            </div>

            {roi.threeYear && (
              <>
                <p className="text-xs font-medium text-muted-foreground mb-3 mt-6 pt-4 border-t">3-Year Cumulative (FY26–FY28)</p>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 text-center mb-4">
                  <div className="p-3 rounded-md bg-muted/50">
                    <p className="text-xs text-muted-foreground">3Y Investment</p>
                    <p className="text-xl font-bold">${roi.threeYear.totalInvestmentK}K</p>
                    <p className="text-[10px] text-muted-foreground">Cumulative</p>
                  </div>
                  <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-900/20">
                    <p className="text-xs text-muted-foreground">3Y Pipeline</p>
                    <p className="text-xl font-bold text-blue-600" data-testid="text-3y-pipeline">${roi.threeYear.totalPipelineM}M</p>
                    <p className="text-[10px] text-muted-foreground">FY26+FY27+FY28</p>
                  </div>
                  <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-900/20">
                    <p className="text-xs text-muted-foreground">3Y Revenue</p>
                    <p className="text-xl font-bold text-emerald-600" data-testid="text-3y-revenue">${roi.threeYear.totalRevenueM}M</p>
                    <p className="text-[10px] text-muted-foreground">Expected total</p>
                  </div>
                  <div className="p-3 rounded-md bg-primary/5">
                    <p className="text-xs text-muted-foreground">3Y ROI</p>
                    <p className="text-xl font-bold text-primary" data-testid="text-3y-roi">{roi.threeYear.roiPct}%</p>
                    <p className="text-[10px] text-muted-foreground">Cumulative return</p>
                  </div>
                  <div className="p-3 rounded-md bg-muted/50">
                    <p className="text-xs text-muted-foreground">3Y Pipe:Invest</p>
                    <p className="text-xl font-bold">{roi.threeYear.pipelineToInvestmentRatio}x</p>
                    <p className="text-[10px] text-muted-foreground">3Y ratio</p>
                  </div>
                  <div className="p-3 rounded-md bg-muted/50">
                    <p className="text-xs text-muted-foreground">FY28 Rev/Head</p>
                    <p className="text-xl font-bold">${roi.threeYear.revenuePerHeadK}K</p>
                    <p className="text-[10px] text-muted-foreground">At full scale</p>
                  </div>
                  <div className="p-3 rounded-md bg-muted/50">
                    <p className="text-xs text-muted-foreground">FY28 Capture</p>
                    <p className="text-xl font-bold">{roi.threeYear.marketCaptureFY28Pct}%</p>
                    <p className="text-[10px] text-muted-foreground">Of $530M market</p>
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center justify-center">
              <FormulaPopover formula={roi.formula}>
                <span className="text-xs text-muted-foreground">View full ROI formula</span>
              </FormulaPopover>
            </div>

            <p className="text-[10px] text-muted-foreground text-center mt-3">
              Source: {data.metadata.dataSource}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
