import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Crosshair, ExternalLink, Download, Search, Users, Rocket,
} from "lucide-react";
import { SiLinkedin } from "react-icons/si";

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${(value / 1e3).toFixed(0)}K`;
}

export default function ABMTargeting() {
  const [country, setCountry] = useState("all");

  const queryParams = new URLSearchParams();
  if (country !== "all") queryParams.set("country", country);
  queryParams.set("minScore", "40");

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/opportunities", `?${queryParams.toString()}`],
  });

  const abmTargets = data?.data?.slice(0, 100) || [];

  const handleExportForApollo = () => {
    if (!abmTargets.length) return;
    const csv = [
      ["Company Name", "Country", "Industry", "Revenue", "SAP Status", "Fit Score", "Apollo Search URL"].join(","),
      ...abmTargets.map((p: any) =>
        [
          p.accountName,
          p.country,
          p.industry,
          p.revenue,
          p.migrationTarget,
          p.score,
          `https://app.apollo.io/#/people?organizationName=${encodeURIComponent(p.accountName)}`,
        ]
          .map(v => `"${String(v || '').replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ntt_data_abm_apollo_targets_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportForClay = () => {
    if (!abmTargets.length) return;
    const csv = [
      ["Company Name", "Domain Guess", "Country", "Industry", "Revenue", "SAP Status", "Fit Score"].join(","),
      ...abmTargets.map((p: any) => {
        const domain = p.accountName
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/)
          .slice(0, 2)
          .join("") + ".com";
        return [p.accountName, domain, p.country, p.industry, p.revenue, p.migrationTarget, p.score]
          .map(v => `"${String(v || '').replace(/"/g, '""')}"`)
          .join(",");
      }),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ntt_data_abm_clay_targets_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-5" data-testid="abm-targeting-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">ABM Target Profiles</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Export high-fit prospects for Apollo.io enrichment and Clay.com ABM workflows
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Crosshair className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">ABM-Ready Targets</p>
                <p className="text-2xl font-semibold">{abmTargets.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Score 40+ prospects</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate cursor-pointer" data-testid="card-apollo-integration" onClick={() => window.open("https://www.apollo.io/", "_blank")}>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-orange-500/10 flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">Apollo.io</p>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Contact enrichment & discovery. Export target list to find decision-makers.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate cursor-pointer" data-testid="card-clay-integration" onClick={() => window.open("https://www.clay.com/", "_blank")}>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center shrink-0">
                <Rocket className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">Clay.com</p>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Automated ABM workflows. Import enriched data for personalized outreach.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="p-4 bg-muted/30">
        <div className="text-sm space-y-2">
          <p className="font-medium text-foreground">ABM Workflow Pipeline</p>
          <div className="flex items-center gap-2 flex-wrap text-muted-foreground">
            <Badge variant="default">1. Export Target List</Badge>
            <span className="text-xs">then</span>
            <Badge variant="secondary">2. Apollo.io Enrichment</Badge>
            <span className="text-xs">then</span>
            <Badge variant="secondary">3. Clay.com ABM Automation</Badge>
            <span className="text-xs">then</span>
            <Badge variant="outline">4. Personalized Outreach</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Export CSV files below formatted for direct import into Apollo.io (for contact discovery) and Clay.com (for automated enrichment and outreach sequences).
          </p>
        </div>
      </Card>

      <div className="flex items-center gap-3 flex-wrap">
        <Select value={country} onValueChange={setCountry}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            <SelectItem value="Singapore">Singapore</SelectItem>
            <SelectItem value="Malaysia">Malaysia</SelectItem>
            <SelectItem value="Indonesia">Indonesia</SelectItem>
            <SelectItem value="Australia/NZ">Australia/NZ</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="default" size="sm" onClick={handleExportForApollo} data-testid="button-export-apollo">
          <Download className="w-4 h-4 mr-2" />
          Export for Apollo.io
        </Button>
        <Button variant="secondary" size="sm" onClick={handleExportForClay} data-testid="button-export-clay">
          <Download className="w-4 h-4 mr-2" />
          Export for Clay.com
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-4">
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              {abmTargets.length} ABM Target Accounts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card z-10 w-16">Fit</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[200px]">Account Name</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Country</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Industry</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">SAP Status</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Revenue</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {abmTargets.map((p: any, i: number) => (
                    <TableRow key={i} data-testid={`row-abm-target-${i}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={p.score} className="w-10 h-2" />
                          <span className="text-xs font-medium">{p.score}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{p.accountName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{p.country}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.industry || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={p.migrationTarget === "Migration Target" ? "default" : "secondary"} className="text-xs">
                          {p.migrationTarget}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {formatRevenue(p.revenue)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.open(`https://app.apollo.io/#/people?organizationName=${encodeURIComponent(p.accountName)}`, "_blank")}
                            data-testid={`button-apollo-${i}`}
                          >
                            <Search className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.open(`https://www.linkedin.com/company/${encodeURIComponent(p.accountName.toLowerCase().replace(/\s+/g, '-'))}`, "_blank")}
                            data-testid={`button-linkedin-${i}`}
                          >
                            <SiLinkedin className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
