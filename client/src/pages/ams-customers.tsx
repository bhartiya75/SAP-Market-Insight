import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, Filter, Download, Server, Cloud, CloudOff, Users, DollarSign, Sparkles, Loader2, ChevronDown, ChevronUp, Target, TrendingUp, Lightbulb, BarChart3, Globe, Link2,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

function formatContractValue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e6) return `€${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `€${(value / 1e3).toFixed(1)}K`;
  return `€${value.toFixed(0)}`;
}

export default function AMSCustomers() {
  const [country, setCountry] = useState("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [insights, setInsights] = useState<Record<string, any>>({});
  const [loadingInsight, setLoadingInsight] = useState<string | null>(null);

  const queryParams = new URLSearchParams();
  if (country !== "all") queryParams.set("country", country);
  if (category !== "all") queryParams.set("category", category);
  if (search) queryParams.set("search", search);

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/ams-customers", `?${queryParams.toString()}`],
  });

  const fetchInsight = async (customer: any) => {
    const key = customer.nttCustomerName;
    if (insights[key]) {
      setExpandedCard(expandedCard === key ? null : key);
      return;
    }
    setExpandedCard(key);
    setLoadingInsight(key);
    try {
      const result = await apiRequest("POST", "/api/customers/insights", {
        companyName: customer.nttCustomerName,
        country: customer.country,
        context: "ams",
        segment: customer.customerSegment,
        contractValue: customer.amsContractValue,
        cloudStatus: customer.moveToCloud === "Yes" ? "migrated to cloud" : "on-premise",
      });
      const data = await result.json();
      setInsights(prev => ({ ...prev, [key]: data }));
    } catch {
      setInsights(prev => ({ ...prev, [key]: { error: true } }));
    } finally {
      setLoadingInsight(null);
    }
  };

  const handleExport = () => {
    if (!data?.data) return;
    const csv = [
      ["NTT Customer Name", "SAP Customer Name", "ERP ID", "Country", "Segment", "Category", "Move Account", "Cloud Status", "Pipeline", "AMS Contract Value (EUR)"].join(","),
      ...data.data.map((a: any) =>
        [a.nttCustomerName, a.sapCustomerName, a.erpCustomerId, a.country, a.customerSegment, a.category, a.moveAccount, a.moveToCloud, a.pipelineSAPCRM, a.amsContractValue]
          .map(v => `"${String(v || '').replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ntt_ams_customers_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const amsData = data?.data || [];

  return (
    <div className="p-6 space-y-5" data-testid="ams-customers-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AMS Install Base</h1>
          <p className="text-sm text-muted-foreground mt-1">
            NTT DATA AMS customer portfolio — SAP IB matched with GTM motion insights
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExport} data-testid="button-export-ams">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {!isLoading && data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card data-testid="stat-total-ams">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total AMS Customers</p>
                  <p className="text-2xl font-semibold">{data.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">{data.summary.matched} SAP matched, {data.summary.unique} NTT unique</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Server className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-contract-value">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Contract Value</p>
                  <p className="text-2xl font-semibold">{formatContractValue(data.totalContractValue)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Combined AMS contracts</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-cloud-status">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Cloud Migration</p>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1">
                      <Cloud className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                      <span className="text-lg font-semibold text-green-600 dark:text-green-400">{data.summary.movedToCloud}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CloudOff className="w-3.5 h-3.5 text-yellow-600 dark:text-yellow-400" />
                      <span className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">{data.summary.notMovedToCloud}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Cloud vs on-premise</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center shrink-0">
                  <Cloud className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-segments">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Segments & Pipeline</p>
                  <div className="flex items-center gap-3 mt-1">
                    <div>
                      <span className="text-lg font-semibold">{data.summary.enterprise}</span>
                      <span className="text-xs text-muted-foreground ml-1">Ent</span>
                    </div>
                    <div>
                      <span className="text-lg font-semibold">{data.summary.corporate}</span>
                      <span className="text-xs text-muted-foreground ml-1">Corp</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{data.summary.withPipeline} active pipeline</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-primary" />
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
                placeholder="Search by customer name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-ams"
              />
            </div>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="w-[150px]" data-testid="select-country">
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                <SelectItem value="Australia">Australia</SelectItem>
                <SelectItem value="Malaysia">Malaysia</SelectItem>
                <SelectItem value="Indonesia">Indonesia</SelectItem>
                <SelectItem value="Singapore">Singapore</SelectItem>
                <SelectItem value="India">India</SelectItem>
                <SelectItem value="Thailand">Thailand</SelectItem>
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[150px]" data-testid="select-category">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Matched">SAP Matched</SelectItem>
                <SelectItem value="NTT Unique">NTT Unique</SelectItem>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="ams-grid">
          {amsData.map((a: any, i: number) => {
            const key = a.nttCustomerName;
            const isExpanded = expandedCard === key;
            const insight = insights[key];
            const isLoadingThis = loadingInsight === key;

            return (
              <Card
                key={i}
                className="transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border-border/60"
                data-testid={`card-ams-${i}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-sm leading-tight truncate" data-testid={`text-ams-name-${i}`} title={a.nttCustomerName}>
                        {a.nttCustomerName}
                      </h3>
                      {a.sapCustomerName && a.sapCustomerName !== a.nttCustomerName && (
                        <div className="flex items-center gap-1 mt-1">
                          <Link2 className="w-3 h-3 text-muted-foreground shrink-0" />
                          <span className="text-[10px] text-muted-foreground truncate" title={a.sapCustomerName}>{a.sapCustomerName}</span>
                        </div>
                      )}
                    </div>
                    <Badge variant={a.category === "Matched" ? "default" : "secondary"} className="text-xs shrink-0" data-testid={`badge-category-${i}`}>
                      {a.category === "Matched" ? "SAP Matched" : "NTT Unique"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <Badge variant="outline" className="text-xs" data-testid={`badge-country-${i}`}>
                      <Globe className="w-3 h-3 mr-1" />{a.country}
                    </Badge>
                    {a.customerSegment && a.customerSegment !== "Unknown" && (
                      <Badge variant={a.customerSegment === "Enterprise" ? "default" : "outline"} className="text-xs">
                        {a.customerSegment}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs mb-3">
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-3 h-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Contract:</span>
                      <span className="font-medium" data-testid={`text-contract-${i}`}>{formatContractValue(a.amsContractValue)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {a.moveToCloud === "Yes" ? (
                        <Cloud className="w-3 h-3 text-green-600 dark:text-green-400" />
                      ) : (
                        <CloudOff className="w-3 h-3 text-yellow-600 dark:text-yellow-400" />
                      )}
                      <span className="text-muted-foreground">Cloud:</span>
                      <span className={`font-medium ${a.moveToCloud === "Yes" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"}`}>
                        {a.moveToCloud === "Yes" ? "Migrated" : "On-Prem"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="w-3 h-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Pipeline:</span>
                      <Badge variant={a.pipelineSAPCRM === "Yes" ? "default" : "outline"} className="text-[10px] h-4 px-1.5">
                        {a.pipelineSAPCRM === "Yes" ? "Active" : "None"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Server className="w-3 h-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Move:</span>
                      <Badge variant={a.moveAccount === "Yes" ? "default" : "outline"} className="text-[10px] h-4 px-1.5">
                        {a.moveAccount === "Yes" ? "Yes" : "No"}
                      </Badge>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs"
                    onClick={() => fetchInsight(a)}
                    disabled={isLoadingThis}
                    data-testid={`button-ams-insight-${i}`}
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
                    <div className="mt-3 pt-3 border-t border-border/60 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200" data-testid={`panel-ams-insight-${i}`}>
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
          })}
        </div>
      )}
    </div>
  );
}
