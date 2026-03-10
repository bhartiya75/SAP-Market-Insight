import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, Filter, Building2, Users, DollarSign, MapPin, Sparkles, Loader2, ChevronDown, ChevronUp, TrendingUp, Target, Lightbulb, BarChart3,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

function getSizeLabel(size: string): string {
  if (size.includes("XXXL")) return "XXXL";
  if (size.includes("XXL")) return "XXL";
  if (size.includes("XL")) return "XL";
  if (size.includes("L")) return "L";
  return size;
}

function getSizeColor(size: string): string {
  if (size.includes("XXXL")) return "bg-primary text-primary-foreground";
  if (size.includes("XXL")) return "bg-primary/80 text-primary-foreground";
  return "bg-primary/60 text-primary-foreground";
}

export default function Customers() {
  const [industry, setIndustry] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [insights, setInsights] = useState<Record<string, any>>({});
  const [loadingInsight, setLoadingInsight] = useState<string | null>(null);

  const queryParams = new URLSearchParams();
  if (industry !== "all") queryParams.set("industry", industry);
  if (search) queryParams.set("search", search);

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/customers", `?${queryParams.toString()}`],
  });

  const { data: summary } = useQuery<any>({
    queryKey: ["/api/dashboard/summary"],
  });

  const uniqueIndustries = summary?.customerIndustries
    ?.map((ci: any) => ci.industry)
    ?.filter(Boolean) || [];

  const fetchInsight = async (customer: any) => {
    const key = customer.groupName;
    if (insights[key]) {
      setExpandedCard(expandedCard === key ? null : key);
      return;
    }
    setExpandedCard(key);
    setLoadingInsight(key);
    try {
      const result = await apiRequest("POST", "/api/customers/insights", {
        companyName: customer.groupName,
        industry: customer.industryGroup || customer.industry,
        country: customer.city,
        revenue: customer.revenue,
        employees: customer.employees,
        context: "customer",
      });
      const data = await result.json();
      setInsights(prev => ({ ...prev, [key]: data }));
    } catch {
      setInsights(prev => ({ ...prev, [key]: { error: true } }));
    } finally {
      setLoadingInsight(null);
    }
  };

  const customers = data?.data || [];
  const lowerLE = data?.lowerLE || [];

  const renderCustomerCard = (c: any, i: number, prefix: string = "") => {
    const key = c.groupName;
    const isExpanded = expandedCard === key;
    const insight = insights[key];
    const isLoadingThis = loadingInsight === key;
    const testPrefix = prefix || "";

    return (
      <Card
        key={i}
        className="transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border-border/60"
        data-testid={`card-${testPrefix}customer-${i}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-sm leading-tight truncate" data-testid={`text-${testPrefix}name-${i}`} title={c.groupName}>
                {c.groupName}
              </h3>
              {c.city && (
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                  <span className="text-xs text-muted-foreground truncate">{c.city}</span>
                </div>
              )}
            </div>
            <Badge className={`text-xs shrink-0 ${getSizeColor(c.tshirtSize)}`} data-testid={`badge-${testPrefix}size-${i}`}>
              {getSizeLabel(c.tshirtSize)}
            </Badge>
          </div>

          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {c.industryGroup && (
              <Badge variant="secondary" className="text-xs" data-testid={`badge-${testPrefix}industry-${i}`}>{c.industryGroup}</Badge>
            )}
            {c.sicGroup && c.sicGroup !== c.industryGroup && (
              <Badge variant="outline" className="text-xs truncate max-w-[140px]" title={c.sicGroup}>{c.sicGroup}</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mb-3">
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3 h-3 text-muted-foreground" />
              <span className="text-muted-foreground">Revenue:</span>
              <span className="font-medium" data-testid={`text-${testPrefix}revenue-${i}`}>{formatRevenue(c.revenue)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3 h-3 text-muted-foreground" />
              <span className="text-muted-foreground">Employees:</span>
              <span className="font-medium" data-testid={`text-${testPrefix}employees-${i}`}>{c.employees ? c.employees.toLocaleString() : "-"}</span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={() => fetchInsight(c)}
            disabled={isLoadingThis}
            data-testid={`button-${testPrefix}insight-${i}`}
          >
            {isLoadingThis ? (
              <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />Analyzing...</>
            ) : isExpanded ? (
              <><ChevronUp className="w-3 h-3 mr-1.5" />Hide SAP Insights</>
            ) : (
              <><Sparkles className="w-3 h-3 mr-1.5" />Get SAP Insights</>
            )}
          </Button>

          {isExpanded && (
            <div className="mt-3 pt-3 border-t border-border/60 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200" data-testid={`panel-${testPrefix}insight-${i}`}>
              {isLoadingThis ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : insight?.error ? (
                <p className="text-xs text-destructive">Failed to generate insights. Please try again.</p>
              ) : insight ? (
                <>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Target className="w-3 h-3 text-primary" />
                      <span className="text-xs font-semibold text-primary">SAP Landscape</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{insight.sapLandscape}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <TrendingUp className="w-3 h-3 text-green-600 dark:text-green-400" />
                      <span className="text-xs font-semibold text-green-600 dark:text-green-400">Opportunities</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {insight.opportunities?.map((opp: string, oi: number) => (
                        <Badge key={oi} variant="secondary" className="text-[10px] bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20">
                          {opp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Lightbulb className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Engagement Approach</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{insight.engagementApproach}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <BarChart3 className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Industry Trends</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{insight.industryTrends}</p>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 space-y-5" data-testid="customers-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Strategic Customer Base</h1>
        <p className="text-sm text-muted-foreground mt-1">
          XL+ enterprise accounts — NTT DATA's proven SAP customer portfolio
        </p>
      </div>

      {!isLoading && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card data-testid="stat-total-customers">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Strategic Accounts</p>
                  <p className="text-2xl font-semibold" data-testid="text-customer-count">{data.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">XL and above enterprises</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-industries">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Industries Served</p>
                  <p className="text-2xl font-semibold">{new Set(customers.map((c: any) => c.industryGroup).filter(Boolean)).size}</p>
                  <p className="text-xs text-muted-foreground mt-1">Across APAC markets</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-total-revenue">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Combined Revenue</p>
                  <p className="text-2xl font-semibold">{formatRevenue(customers.reduce((s: number, c: any) => s + (c.revenue || 0), 0))}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total customer revenue base</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by company or industry..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-customers"
              />
            </div>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger className="w-[200px]" data-testid="select-industry">
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {uniqueIndustries.map((ind: string) => (
                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-40 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="customer-grid">
          {customers.map((c: any, i: number) => renderCustomerCard(c, i))}
        </div>
      )}

      {!isLoading && lowerLE.length > 0 && (
        <div className="space-y-4" data-testid="lower-le-section">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <div className="flex items-center gap-2 px-3">
              <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h2 className="text-lg font-semibold text-amber-600 dark:text-amber-400">Lower LE Opportunities — Australia</h2>
              <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-600 dark:text-amber-400">{lowerLE.length} accounts</Badge>
            </div>
            <div className="h-px flex-1 bg-border" />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            L-sized Australian accounts with existing NTT DATA relationships — strong upsell and expansion potential
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="lower-le-grid">
            {lowerLE.map((c: any, i: number) => renderCustomerCard(c, i, "lle-"))}
          </div>
        </div>
      )}
    </div>
  );
}
