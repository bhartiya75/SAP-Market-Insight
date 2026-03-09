import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  TrendingUp, AlertTriangle, CheckCircle, Globe, DollarSign, BarChart3, Cloud, Server,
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

function getImpactBadgeVariant(impact: string) {
  if (impact === "High") return "default" as const;
  if (impact === "Medium") return "secondary" as const;
  return "outline" as const;
}

export default function MarketAnalysis() {
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/market-analysis"],
  });

  const { data: summary } = useQuery<any>({
    queryKey: ["/api/dashboard/summary"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="market-analysis-loading">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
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
    <div className="p-6 space-y-6" data-testid="market-analysis-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">SAP Market Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Total Addressable Market & SAP ecosystem trends - SAP Install Base only
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="stat-tam-prospects">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">SAP LE Prospects</p>
                <p className="text-2xl font-semibold">{tam.totalProspects}</p>
                <p className="text-xs text-muted-foreground mt-1">100% SAP install base</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-tam-revenue">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Market Revenue</p>
                <p className="text-2xl font-semibold">{formatCurrency(tam.totalRevenue)}</p>
                <p className="text-xs text-muted-foreground mt-1">Combined prospect revenue</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-migration-targets">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Migration Targets</p>
                <p className="text-2xl font-semibold">{tam.migrationTargets}</p>
                <p className="text-xs text-muted-foreground mt-1">{((tam.migrationTargets / tam.totalProspects) * 100).toFixed(1)}% of market</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-ams-insights">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">AMS Customers</p>
                <p className="text-2xl font-semibold">{amsInsights?.totalAMSCustomers || 0}</p>
                <p className="text-xs text-muted-foreground mt-1">{amsInsights?.matchedWithSAP || 0} SAP matched</p>
              </div>
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Server className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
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
              <CardTitle className="text-base font-medium">Country-Level TAM Breakdown</CardTitle>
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
