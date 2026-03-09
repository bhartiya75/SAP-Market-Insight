import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Building2, Users, Target, TrendingUp, Globe, BarChart3, ArrowRight,
} from "lucide-react";

const COLORS = ["hsl(211, 100%, 45%)", "hsl(195, 85%, 38%)", "hsl(220, 60%, 42%)", "hsl(150, 60%, 40%)", "hsl(280, 55%, 45%)", "hsl(30, 85%, 50%)"];

function formatCurrency(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  return `$${value.toLocaleString()}`;
}

function StatCard({ title, value, subtitle, icon: Icon, trend }: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: any;
  trend?: string;
}) {
  return (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="text-2xl font-semibold tracking-tight">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3 h-3 text-green-600 dark:text-green-400" />
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">{trend}</span>
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading } = useQuery<any>({
    queryKey: ["/api/dashboard/summary"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="dashboard-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-5"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const migrationData = [
    { name: "Migration Target", value: summary.migrationSummary.migrationTarget, fill: COLORS[0] },
    { name: "Managed Services", value: summary.migrationSummary.managedServices, fill: COLORS[1] },
    { name: "No SAP Install", value: summary.migrationSummary.noSAP, fill: COLORS[2] },
    { name: "Other", value: summary.migrationSummary.other, fill: COLORS[3] },
  ].filter(d => d.value > 0);

  const nttRelationshipData = [
    { name: "Existing Customer", value: summary.nttRelationship.existingCustomer, fill: COLORS[0] },
    { name: "Net New Name", value: summary.nttRelationship.netNewName, fill: COLORS[1] },
    { name: "Unknown", value: summary.nttRelationship.unknown, fill: COLORS[4] },
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 space-y-6" data-testid="dashboard-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Executive Summary</h1>
          <p className="text-sm text-muted-foreground mt-1">
            NTT DATA SAP Market Analysis - APAC LE Focus (SG, MY, ID, ANZ)
          </p>
        </div>
        <Badge variant="secondary">
          FY26 Pipeline Analysis
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total LE Prospects"
          value={summary.totalProspects}
          subtitle="Across 4 focus countries"
          icon={Building2}
          trend="Active pipeline"
        />
        <StatCard
          title="NTT DATA Customers"
          value={summary.totalCustomers}
          subtitle="Existing customer base"
          icon={Users}
        />
        <StatCard
          title="Migration Targets"
          value={summary.migrationSummary.migrationTarget}
          subtitle={`${((summary.migrationSummary.migrationTarget / summary.totalProspects) * 100).toFixed(1)}% of total prospects`}
          icon={Target}
          trend="High priority"
        />
        <StatCard
          title="Net New Opportunities"
          value={summary.nttRelationship.netNewName}
          subtitle="Prospects not yet NTT customers"
          icon={TrendingUp}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="chart-country-breakdown">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              Prospects by Country
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.countryBreakdown} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="country" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="migrationTarget" name="Migration Target" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="managedServices" name="Managed Services" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="noSAP" name="No SAP" fill={COLORS[2]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="chart-migration-distribution">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              SAP Migration Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={migrationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {migrationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="chart-industry-breakdown">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Top Industries by Prospect Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.industryBreakdown.slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis dataKey="industry" type="category" tick={{ fontSize: 11 }} width={150} className="fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="total" name="Total Prospects" fill={COLORS[0]} radius={[0, 4, 4, 0]} />
                  <Bar dataKey="migrationTarget" name="Migration Targets" fill={COLORS[1]} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="chart-ntt-relationship">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">NTT DATA Relationship Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nttRelationshipData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {nttRelationshipData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {summary.countryBreakdown.map((c: any) => (
                <div key={c.country} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{c.country}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{c.nttCustomer} existing</span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">{c.newName} new</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-customer-industries">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">NTT DATA Existing Customer Base - Industry Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.customerIndustries.slice(0, 12)} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="industry" tick={{ fontSize: 10, angle: -35, textAnchor: "end" }} className="fill-muted-foreground" interval={0} />
                <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name="Customers" fill={COLORS[3]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
