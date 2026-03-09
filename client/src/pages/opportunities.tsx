import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Target, Download, Zap, TrendingUp, AlertCircle } from "lucide-react";

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${(value / 1e3).toFixed(0)}K`;
}

function getScoreColor(score: number) {
  if (score >= 60) return "text-green-600 dark:text-green-400";
  if (score >= 30) return "text-yellow-600 dark:text-yellow-400";
  return "text-muted-foreground";
}

function getScoreLabel(score: number) {
  if (score >= 60) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function getScoreBadgeVariant(score: number) {
  if (score >= 60) return "default" as const;
  if (score >= 30) return "secondary" as const;
  return "outline" as const;
}

export default function Opportunities() {
  const [country, setCountry] = useState("all");
  const [minScore, setMinScore] = useState("0");

  const queryParams = new URLSearchParams();
  if (country !== "all") queryParams.set("country", country);
  if (parseInt(minScore) > 0) queryParams.set("minScore", minScore);

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/opportunities", `?${queryParams.toString()}`],
  });

  const handleExport = () => {
    if (!data?.data) return;
    const csv = [
      ["Account Name", "Country", "Industry", "Score", "SAP Install Base", "Migration Target", "NTT Relationship", "Revenue"].join(","),
      ...data.data.map((p: any) =>
        [p.accountName, p.country, p.industry, p.score, p.sapInstallBase, p.migrationTarget, p.nttCustomer, p.revenue]
          .map(v => `"${String(v || '').replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ntt_data_opportunities_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-5" data-testid="opportunities-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Opportunities for NTT DATA</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Scored and ranked prospects based on NTT DATA fit criteria
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExport} data-testid="button-export-opportunities">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {!isLoading && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card data-testid="stat-high-opp">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">High Priority</p>
                  <p className="text-2xl font-semibold text-green-600 dark:text-green-400">{data.scoreBuckets.high}</p>
                  <p className="text-xs text-muted-foreground mt-1">Score 60+</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-med-opp">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Medium Priority</p>
                  <p className="text-2xl font-semibold text-yellow-600 dark:text-yellow-400">{data.scoreBuckets.medium}</p>
                  <p className="text-xs text-muted-foreground mt-1">Score 30-59</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-yellow-500/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="stat-low-opp">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Exploratory</p>
                  <p className="text-2xl font-semibold">{data.scoreBuckets.low}</p>
                  <p className="text-xs text-muted-foreground mt-1">Score below 30</p>
                </div>
                <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Target className="w-4 h-4 text-muted-foreground shrink-0" />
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
            <Select value={minScore} onValueChange={setMinScore}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Min Score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">All Scores</SelectItem>
                <SelectItem value="30">Score 30+</SelectItem>
                <SelectItem value="60">Score 60+</SelectItem>
                <SelectItem value="80">Score 80+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="p-4 bg-muted/30">
        <div className="text-sm text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Scoring Methodology</p>
          <p>Migration Target (+40) | Managed Services Potential (+25) | SAP Install Base (+20, all qualify) | Existing NTT Customer (+15) | Revenue &gt;$10B (+10) | Revenue &gt;$1B (+5)</p>
        </div>
      </Card>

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
              <Target className="w-4 h-4 text-muted-foreground" />
              {data?.total || 0} Scored Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card z-10 w-16">Score</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[200px]">Account Name</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Country</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Industry</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">SAP Status</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">NTT Relationship</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data?.map((p: any, i: number) => (
                    <TableRow key={i} data-testid={`row-opportunity-${i}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={p.score} className="w-12 h-2" />
                          <span className={`text-xs font-medium ${getScoreColor(p.score)}`}>{p.score}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{p.accountName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{p.country}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.industry || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={getScoreBadgeVariant(p.score)} className="text-xs">
                          {p.migrationTarget}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.nttCustomer === "Existing Customer" ? "default" : "secondary"} className="text-xs">
                          {p.nttCustomer}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {formatRevenue(p.revenue)}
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
