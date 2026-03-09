import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Building2, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${(value / 1e3).toFixed(0)}K`;
}

function getMigrationBadgeVariant(target: string) {
  if (target === "Migration Target") return "default" as const;
  if (target === "Managed Services Potential") return "secondary" as const;
  return "outline" as const;
}

export default function Prospects() {
  const [country, setCountry] = useState("all");
  const [migrationTarget, setMigrationTarget] = useState("all");
  const [nttCustomer, setNttCustomer] = useState("all");
  const [search, setSearch] = useState("");

  const queryParams = new URLSearchParams();
  if (country !== "all") queryParams.set("country", country);
  if (migrationTarget !== "all") queryParams.set("migrationTarget", migrationTarget);
  if (nttCustomer !== "all") queryParams.set("nttCustomer", nttCustomer);
  if (search) queryParams.set("search", search);

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/prospects", `?${queryParams.toString()}`],
  });

  const handleExport = () => {
    if (!data?.data) return;
    const csv = [
      ["Account Name", "Country", "Industry", "SAP Install Base", "Migration Target", "NTT Relationship", "Revenue", "Parent Company"].join(","),
      ...data.data.map((p: any) =>
        [p.accountName, p.country, p.industry, p.sapInstallBase, p.migrationTarget, p.nttCustomer, p.revenue, p.parentCompany]
          .map(v => `"${String(v || '').replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ntt_data_le_prospects_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-5" data-testid="prospects-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Potential Customer Base</h1>
          <p className="text-sm text-muted-foreground mt-1">
            LE prospects across focus markets with SAP install base analysis
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExport} data-testid="button-export-prospects">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by company, industry, or parent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-prospects"
              />
            </div>
            <Select value={country} onValueChange={setCountry} data-testid="select-country">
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
            <Select value={migrationTarget} onValueChange={setMigrationTarget}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Migration Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Migration Target">Migration Target</SelectItem>
                <SelectItem value="Managed Services Potential">Managed Services</SelectItem>
                <SelectItem value="No SAP Install Base">No SAP Install Base</SelectItem>
              </SelectContent>
            </Select>
            <Select value={nttCustomer} onValueChange={setNttCustomer}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="NTT Relationship" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Existing Customer">Existing Customer</SelectItem>
                <SelectItem value="Net New Name">Net New Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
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
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                {data?.total || 0} LE Prospects
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[200px]">Account Name</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Country</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Industry</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">SAP Status</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Migration</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">NTT Relationship</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data?.map((p: any, i: number) => (
                    <TableRow key={i} data-testid={`row-prospect-${i}`}>
                      <TableCell className="font-medium text-sm">{p.accountName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{p.country}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.industry || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={p.sapInstallBase === "Yes" ? "default" : "outline"} className="text-xs">
                          {p.sapInstallBase}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getMigrationBadgeVariant(p.migrationTarget)} className="text-xs">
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
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
