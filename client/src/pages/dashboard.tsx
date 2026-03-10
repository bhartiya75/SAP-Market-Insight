import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
} from "recharts";
import {
  Building2, Users, Target, TrendingUp, Globe, BarChart3, ArrowRight,
  DollarSign, Award, Briefcase, Shield, Layers, Zap, ChevronRight, MapPin,
  Info, ChevronDown, ChevronUp, CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

const COLORS = ["hsl(211, 100%, 45%)", "hsl(150, 60%, 40%)", "hsl(280, 55%, 45%)", "hsl(30, 85%, 50%)", "hsl(195, 85%, 38%)", "hsl(350, 65%, 50%)"];

function MarketFunnel({ marketOpportunity, gtmSummary, tamMethodology }: any) {
  const [showMethodology, setShowMethodology] = useState(false);
  const tam = tamMethodology?.tam;
  const infl = tamMethodology?.influenceable;

  return (
    <div>
      <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
        <Target className="w-5 h-5 text-primary" />
        Market Opportunity Funnel
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 relative" data-testid="opportunity-kpis">
        <div className="relative">
          <Card className="border-2 border-slate-300 dark:border-slate-600 h-full" data-testid="kpi-tam">
            <CardContent className="p-5">
              <div className="flex items-center gap-1.5 mb-1">
                <Globe className="w-4 h-4 text-slate-500" />
                <p className="text-sm text-muted-foreground">SAP TAM</p>
              </div>
              <p className="text-3xl font-bold text-slate-700 dark:text-slate-300" data-testid="text-tam-value">
                ${(marketOpportunity.totalSAPMarketM / 1000).toFixed(1)}B
              </p>
              <p className="text-xs text-muted-foreground mt-1">Total SAP services market</p>
              <p className="text-xs text-muted-foreground">SG + MY + ID + ANZ</p>
            </CardContent>
          </Card>
          <div className="hidden lg:flex absolute right-[-14px] top-1/2 -translate-y-1/2 z-10">
            <ChevronRight className="w-7 h-7 text-muted-foreground/40" />
          </div>
        </div>

        <div className="relative">
          <Card className="border-2 border-blue-200 dark:border-blue-800 h-full" data-testid="kpi-influenceable">
            <CardContent className="p-5">
              <div className="flex items-center gap-1.5 mb-1">
                <Target className="w-4 h-4 text-blue-500" />
                <p className="text-sm text-muted-foreground">Influenceable Market</p>
              </div>
              <p className="text-3xl font-bold text-blue-600" data-testid="text-market-value">
                ${marketOpportunity.influenceableMarketM}M
              </p>
              <p className="text-xs text-muted-foreground mt-1">{marketOpportunity.marketGrowthTo530M}</p>
              <p className="text-xs text-muted-foreground">
                {Math.round(marketOpportunity.influenceableMarketM / marketOpportunity.totalSAPMarketM * 100)}% of TAM
              </p>
            </CardContent>
          </Card>
          <div className="hidden lg:flex absolute right-[-14px] top-1/2 -translate-y-1/2 z-10">
            <ChevronRight className="w-7 h-7 text-muted-foreground/40" />
          </div>
        </div>

        <div className="relative">
          <Card className="border-2 border-purple-200 dark:border-purple-800 h-full" data-testid="kpi-pipeline">
            <CardContent className="p-5">
              <div className="flex items-center gap-1.5 mb-1">
                <BarChart3 className="w-4 h-4 text-purple-500" />
                <p className="text-sm text-muted-foreground">Y1 Pipeline</p>
              </div>
              <p className="text-3xl font-bold text-purple-600" data-testid="text-pipeline-value">
                ${gtmSummary.pipelineY1M}M
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round(gtmSummary.pipelineY1M / marketOpportunity.influenceableMarketM * 100)}% of influenceable
              </p>
              <p className="text-xs text-muted-foreground">3Y: ${gtmSummary.threeYearPipelineM}M</p>
            </CardContent>
          </Card>
          <div className="hidden lg:flex absolute right-[-14px] top-1/2 -translate-y-1/2 z-10">
            <ChevronRight className="w-7 h-7 text-muted-foreground/40" />
          </div>
        </div>

        <Card className="border-2 border-emerald-200 dark:border-emerald-800 h-full" data-testid="kpi-revenue">
          <CardContent className="p-5">
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              <p className="text-sm text-muted-foreground">Y1 Expected Revenue</p>
            </div>
            <p className="text-3xl font-bold text-emerald-600" data-testid="text-revenue-value">
              ${gtmSummary.revenueY1M}M
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {gtmSummary.blendedWinRatePct}% blended win rate
            </p>
            <p className="text-xs text-muted-foreground">3Y: ${gtmSummary.threeYearRevenueM}M</p>
          </CardContent>
        </Card>
      </div>

      {tamMethodology && (
        <div className="mt-3">
          <button
            onClick={() => setShowMethodology(!showMethodology)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded hover:bg-muted/50"
            data-testid="btn-methodology-toggle"
          >
            <Info className="w-3.5 h-3.5" />
            <span>How we calculate these numbers</span>
            {showMethodology ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showMethodology && (
            <Card className="mt-2 border-dashed" data-testid="methodology-panel">
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <Globe className="w-3.5 h-3.5 text-slate-500" />
                      {tam?.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">{tam?.description}</p>
                    <div className="space-y-1">
                      {tam?.countryBreakdown?.map((c: any) => (
                        <div key={c.country} className="flex items-center justify-between text-xs px-2 py-1 bg-muted/30 rounded">
                          <span className="font-medium">{c.country}</span>
                          <span className="text-muted-foreground">${c.marketM}M — {c.note}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2 italic">Source: {tam?.source}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <Target className="w-3.5 h-3.5 text-blue-500" />
                      {infl?.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">{infl?.description}</p>
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs font-mono mb-2">
                      {infl?.formula}
                    </div>
                    <div className="space-y-1">
                      {infl?.factors?.map((f: string, i: number) => (
                        <p key={i} className="text-xs text-muted-foreground flex gap-1.5">
                          <span className="text-blue-500 shrink-0">-</span>
                          {f}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <BarChart3 className="w-3.5 h-3.5 text-purple-500" />
                      {tamMethodology.pipeline?.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">{tamMethodology.pipeline?.description}</p>
                    {tamMethodology.pipeline?.model && Object.entries(tamMethodology.pipeline.model).map(([k, v]: [string, any]) => (
                      <p key={k} className="text-xs text-muted-foreground mb-1">
                        <span className="font-medium capitalize">{k}:</span> {v}
                      </p>
                    ))}
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                      {tamMethodology.revenue?.label}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">{tamMethodology.revenue?.description}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {tamMethodology.revenue?.winRates && Object.entries(tamMethodology.revenue.winRates).map(([k, v]: [string, any]) => (
                        <div key={k} className="text-xs px-2 py-1 bg-muted/30 rounded flex justify-between">
                          <span className="font-medium capitalize">{k}</span>
                          <span className="text-emerald-600">{v}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Blended win rate: {tamMethodology.revenue?.blendedWinRatePct}%
                    </p>
                  </div>
                </div>

                {infl?.growthTrajectory && (
                  <div className="pt-3 border-t">
                    <h4 className="text-sm font-semibold mb-2">Growth Trajectory</h4>
                    <div className="grid grid-cols-3 gap-3">
                      {infl.growthTrajectory.map((g: any) => (
                        <div key={g.year} className="text-xs p-2 bg-muted/30 rounded">
                          <p className="font-semibold">{g.year}: ${g.marketM}M</p>
                          {g.growthPct && <p className="text-emerald-600">+{g.growthPct}% YoY</p>}
                          <p className="text-muted-foreground mt-0.5">{g.driver}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery<any>({ queryKey: ["/api/executive-summary"] });
  const [showActions, setShowActions] = useState(false);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="dashboard-loading">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { companySnapshot, marketOpportunity, gtmSummary, tamMethodology, topCapabilities, strategicAlignment, countrySnapshot } = data;

  const tierData = [
    { name: "Strategic", value: gtmSummary.tierDistribution.strategic, fill: COLORS[0] },
    { name: "Growth", value: gtmSummary.tierDistribution.growth, fill: COLORS[4] },
    { name: "Nurture", value: gtmSummary.tierDistribution.nurture, fill: COLORS[3] },
  ];

  const roadmapData = gtmSummary.annualRoadmap.map((fy: any) => ({
    ...fy,
    label: fy.year,
  }));

  const alignmentColors: Record<string, string> = {
    "Strong": "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20",
    "Moderate": "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20",
    "Developing": "text-red-500 bg-red-50 dark:bg-red-900/20",
  };

  return (
    <div className="p-6 space-y-8" data-testid="dashboard-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">Executive Summary</h1>
          <p className="text-sm text-muted-foreground mt-1">
            NTT DATA SAP Market Analysis — APAC Large Enterprise (SG, MY, ID, ANZ) · SAP Install Base Only
          </p>
        </div>
        <Badge variant="secondary" data-testid="badge-fy">FY26–FY28 Strategic Plan</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-muted/40 border" data-testid="company-snapshot">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <Building2 className="w-3.5 h-3.5 text-primary" />
          <span className="font-medium">{companySnapshot.name}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
          <span>{companySnapshot.revenue} revenue</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <Users className="w-3.5 h-3.5 text-blue-600" />
          <span>{companySnapshot.employees} employees</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <Briefcase className="w-3.5 h-3.5 text-purple-600" />
          <span>{companySnapshot.consultants} SAP consultants</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <Shield className="w-3.5 h-3.5 text-amber-600" />
          <span>{companySnapshot.sapPartnerStatus}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border text-sm">
          <Globe className="w-3.5 h-3.5 text-teal-600" />
          <span>{companySnapshot.countries} countries · {companySnapshot.globalCustomers} customers</span>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          NTT DATA Capability Summary
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" data-testid="capability-tiles">
          {(topCapabilities || []).map((cap: any, i: number) => {
            const icons = [Zap, Shield, TrendingUp, BarChart3, Layers];
            const tileThemes = [
              { text: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20", border: "border-blue-200 dark:border-blue-800", bar: "bg-blue-500" },
              { text: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20", border: "border-purple-200 dark:border-purple-800", bar: "bg-purple-500" },
              { text: "text-teal-600", bg: "bg-teal-50 dark:bg-teal-900/20", border: "border-teal-200 dark:border-teal-800", bar: "bg-teal-500" },
              { text: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20", border: "border-amber-200 dark:border-amber-800", bar: "bg-amber-500" },
              { text: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-900/20", border: "border-rose-200 dark:border-rose-800", bar: "bg-rose-500" },
            ];
            const Icon = icons[i % icons.length];
            const theme = tileThemes[i % tileThemes.length];
            const wpBadge = cap.winProbability === "High"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              : cap.winProbability === "Medium"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
            return (
              <Card key={cap.service} className={`border ${theme.border}`} data-testid={`capability-tile-${i}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`w-4 h-4 ${theme.text}`} />
                    <p className="text-xs font-semibold truncate">{cap.service}</p>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] text-muted-foreground">CSI</p>
                      <p className={`text-lg font-bold ${theme.text}`}>{cap.score}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground">Win Prob.</p>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${wpBadge}`} data-testid={`badge-win-prob-${i}`}>
                        {cap.winProbability} ({cap.winProbabilityPct}%)
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 w-full bg-muted rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${theme.bar}`} style={{ width: `${cap.score}%` }} />
                  </div>
                  <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
                    <span>{cap.marketDemand} prospects</span>
                    <span>Skill {cap.skillProfileScore}/100</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <p className="text-[10px] text-muted-foreground mt-2 px-1">
          CSI = Market demand (30%) + Customer base (25%) + AMS presence (20%) + Skill profile (25%) · 14,400+ SAP consultants · Offshore delivery: India, Philippines, Vietnam
        </p>
        <div className="mt-3">
          <button
            onClick={() => setShowActions(!showActions)}
            className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            data-testid="btn-toggle-actions"
          >
            {showActions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            How to Win — 3 Actions per Capability
          </button>
          {showActions && (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(topCapabilities || []).map((cap: any, i: number) => (
                <Card key={cap.service} className="border" data-testid={`actions-card-${i}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold">{cap.service}</p>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        cap.winProbability === "High" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : cap.winProbability === "Medium" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
                      }`}>{cap.winProbability}</span>
                    </div>
                    {cap.skillProfileNote && (
                      <p className="text-[10px] text-muted-foreground mb-2 italic">{cap.skillProfileNote}</p>
                    )}
                    <ol className="space-y-1.5">
                      {(cap.actions || []).map((action: string, j: number) => (
                        <li key={j} className="flex gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <MarketFunnel marketOpportunity={marketOpportunity} gtmSummary={gtmSummary} tamMethodology={tamMethodology} />

      <div>
        <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          Country Landscape
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="country-snapshot">
          {countrySnapshot.map((c: any, i: number) => (
            <Card key={c.country} data-testid={`card-country-${i}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold">{c.country}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px]">${c.marketSizeM}M market</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="p-2 rounded bg-blue-50 dark:bg-blue-900/20 text-center">
                    <p className="text-[10px] text-muted-foreground">Prospects</p>
                    <p className="text-lg font-bold text-blue-600">{c.prospects}</p>
                  </div>
                  <div className="p-2 rounded bg-emerald-50 dark:bg-emerald-900/20 text-center">
                    <p className="text-[10px] text-muted-foreground">AMS</p>
                    <p className="text-lg font-bold text-emerald-600">{c.amsAccounts}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Strategic</span>
                    <span className="font-medium">{c.strategicAccounts} accounts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Migration</span>
                    <span className="font-medium">{c.migrationTargets} targets</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pipeline</span>
                    <span className="font-medium text-blue-600">${c.pipelineM}M</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Play</span>
                    <span className="font-medium">{c.playName}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            Capability vs Market Demand
          </h2>
          <Card data-testid="card-alignment">
            <CardContent className="p-4">
              <div className="space-y-3">
                {strategicAlignment.map((sa: any, i: number) => (
                  <div key={sa.area} className="space-y-1.5" data-testid={`alignment-${i}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{sa.area}</span>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-[10px] ${alignmentColors[sa.alignment] || ""}`}>
                          {sa.alignment}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{sa.action}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${sa.demandIntensity}%` }} />
                      </div>
                      <span className="text-[10px] text-blue-600 w-6 text-right">{sa.demandIntensity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${sa.nttCapabilityScore}%` }} />
                      </div>
                      <span className="text-[10px] text-emerald-600 w-6 text-right">{sa.nttCapabilityScore}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>{sa.matchingProspects} prospects · {sa.marketGrowthPct}% growth</span>
                      <span>Gap: {sa.gap > 0 ? "+" : ""}{sa.gap}</span>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-4 pt-2 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1"><div className="w-3 h-1.5 rounded bg-blue-500" /> Demand Intensity</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-1.5 rounded bg-emerald-500" /> NTT Capability (CSI)</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            3-Year Revenue Trajectory
          </h2>
          <Card data-testid="card-roadmap">
            <CardContent className="p-4">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roadmapData} barGap={8}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                    <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v: number) => `$${v}M`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }}
                      formatter={(value: number, name: string) => [`$${value}M`, name === "pipelineM" ? "Pipeline" : "Revenue"]}
                    />
                    <Bar dataKey="pipelineM" name="pipelineM" fill="hsl(211, 100%, 45%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="revenueM" name="revenueM" fill="hsl(150, 60%, 40%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {roadmapData.map((fy: any, i: number) => {
                  const textColor = i === 0 ? "text-blue-600" : i === 1 ? "text-emerald-600" : "text-purple-600";
                  return (
                    <div key={fy.year} className="text-center p-2 rounded bg-muted/30">
                      <p className={`text-xs font-semibold ${textColor}`}>{fy.year}</p>
                      <p className="text-xs text-muted-foreground">${fy.pipelineM}M → ${fy.revenueM}M</p>
                      <p className="text-[10px] text-muted-foreground">{fy.winRatePct}% WR</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            GTM Investment Case
          </h2>
          <Card data-testid="card-investment">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-md bg-muted/50">
                  <p className="text-[10px] text-muted-foreground">Y1 Investment</p>
                  <p className="text-lg font-bold">${gtmSummary.investmentY1K}K</p>
                  <p className="text-[10px] text-muted-foreground">{gtmSummary.headcount} headcount</p>
                </div>
                <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-900/20">
                  <p className="text-[10px] text-muted-foreground">Y1 Pipeline</p>
                  <p className="text-lg font-bold text-blue-600">${gtmSummary.pipelineY1M}M</p>
                  <p className="text-[10px] text-muted-foreground">{gtmSummary.totalAccounts} accounts</p>
                </div>
                <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-900/20">
                  <p className="text-[10px] text-muted-foreground">Y1 Revenue</p>
                  <p className="text-lg font-bold text-emerald-600">${gtmSummary.revenueY1M}M</p>
                  <p className="text-[10px] text-muted-foreground">{gtmSummary.blendedWinRatePct}% win rate</p>
                </div>
                <div className="p-3 rounded-md bg-primary/5">
                  <p className="text-[10px] text-muted-foreground">Y1 ROI</p>
                  <p className="text-lg font-bold text-primary">{gtmSummary.roiY1Pct}%</p>
                  <p className="text-[10px] text-muted-foreground">3Y: {gtmSummary.roi3YPct}%</p>
                </div>
              </div>
              <div className="mt-3 p-2 rounded bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground">
                  {gtmSummary.competitorsExcluded} competitor accounts excluded · SAP install base only · NTT FY starts April
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Account Targeting
          </h2>
          <Card data-testid="card-targeting">
            <CardContent className="p-4">
              <div className="flex items-center gap-6">
                <div className="w-40 h-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={tierData}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={60}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {tierData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: "12px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2">
                  {tierData.map((t: any) => (
                    <div key={t.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: t.fill }} />
                        <span>{t.name}</span>
                      </div>
                      <span className="font-medium">{t.value}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Prospects</span>
                      <span className="font-medium">{gtmSummary.totalProspectAccounts}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>AMS Upsell</span>
                      <span className="font-medium">{gtmSummary.totalAmsAccounts}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Total Target Accounts</span>
                      <span className="font-bold">{gtmSummary.totalAccounts}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Target className="w-3 h-3" />
                    <span>{marketOpportunity.migrationTargets} migration targets ({marketOpportunity.migrationPct}%)</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          Key Differentiators
        </h2>
        <Card data-testid="card-awards">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {companySnapshot.awards.map((award: string, i: number) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded bg-muted/30" data-testid={`award-${i}`}>
                  <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span className="text-xs">{award}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-3 flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Top Service Capabilities (CSI Score)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3" data-testid="top-capabilities">
          {topCapabilities.map((cap: any, i: number) => {
            const wpColor = cap.winProbability === "High"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              : cap.winProbability === "Medium"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
            return (
            <Card key={cap.service} data-testid={`cap-${i}`}>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-2 min-h-[2rem] flex items-center justify-center">{cap.service}</p>
                <p className="text-2xl font-bold text-primary">{cap.score}</p>
                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold mt-1 ${wpColor}`}>
                  {cap.winProbability} ({cap.winProbabilityPct}%)
                </span>
                <p className="text-[10px] text-muted-foreground mt-1">{cap.marketDemand} prospects · Skill {cap.skillProfileScore}/100</p>
              </CardContent>
            </Card>
          );})}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="nav-ctas">
        <Link href="/capabilities">
          <Card className="cursor-pointer hover:border-primary/50 transition-colors group" data-testid="link-capabilities">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <Shield className="w-5 h-5 text-primary" />
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <h3 className="text-sm font-semibold mb-1">Capabilities Deep Dive</h3>
              <p className="text-xs text-muted-foreground">
                CSI, ISI, GSI scoring · Competitive matrix · AI platform maturity · Service portfolio analysis
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/market-analysis">
          <Card className="cursor-pointer hover:border-primary/50 transition-colors group" data-testid="link-market">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <Globe className="w-5 h-5 text-primary" />
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <h3 className="text-sm font-semibold mb-1">SAP Market Analysis</h3>
              <p className="text-xs text-muted-foreground">
                $2.6B market sizing · Demand areas · Country deep dives · Strategic focus areas · Service revenue potential
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/gtm-plan">
          <Card className="cursor-pointer hover:border-primary/50 transition-colors group" data-testid="link-gtm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <h3 className="text-sm font-semibold mb-1">Go-to-Market Plan</h3>
              <p className="text-xs text-muted-foreground">
                3-tier targeting · AMS upsell · 12-quarter waterfall · Country plays · Sales effort model · ROI
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <p className="text-[10px] text-muted-foreground text-center">
        Source: {data.metadata.dataSource} · Generated {new Date(data.metadata.generatedAt).toLocaleDateString()}
      </p>
    </div>
  );
}
