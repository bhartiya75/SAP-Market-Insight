import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Search, Filter, Download, Server, Cloud, CloudOff, Users, DollarSign, LinkIcon,
} from "lucide-react";

function formatContractValue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e6) return `€${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `€${(value / 1e3).toFixed(1)}K`;
  return `€${value.toFixed(0)}`;
}

export default function AMSCustomers() {
  const [country, setCountry] = useState("all");
  const [customerSegment, setCustomerSegment] = useState("all");
  const [category, setCategory] = useState("all");
  const [moveAccount, setMoveAccount] = useState("all");
  const [search, setSearch] = useState("");

  const queryParams = new URLSearchParams();
  if (country !== "all") queryParams.set("country", country);
  if (customerSegment !== "all") queryParams.set("customerSegment", customerSegment);
  if (category !== "all") queryParams.set("category", category);
  if (moveAccount !== "all") queryParams.set("moveAccount", moveAccount);
  if (search) queryParams.set("search", search);

  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/ams-customers", `?${queryParams.toString()}`],
  });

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

  return (
    <div className="p-6 space-y-5" data-testid="ams-customers-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AMS Install Base</h1>
          <p className="text-sm text-muted-foreground mt-1">
            NTT DATA AMS customer base - SAP IB matched analysis with GTM motion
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
                  <p className="text-xs text-muted-foreground mt-1">Combined AMS contract value</p>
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
                  <p className="text-sm text-muted-foreground mb-1">Cloud Migration Status</p>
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
                  <p className="text-xs text-muted-foreground mt-1">Moved vs not moved to cloud</p>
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
                  <p className="text-sm text-muted-foreground mb-1">Customer Segments</p>
                  <div className="flex items-center gap-3 mt-1">
                    <div>
                      <span className="text-lg font-semibold">{data.summary.enterprise}</span>
                      <span className="text-xs text-muted-foreground ml-1">Enterprise</span>
                    </div>
                    <div>
                      <span className="text-lg font-semibold">{data.summary.corporate}</span>
                      <span className="text-xs text-muted-foreground ml-1">Corporate</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Pipeline: {data.summary.withPipeline} active</p>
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
              <SelectTrigger className="w-[150px]">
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
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Matched">SAP Matched</SelectItem>
                <SelectItem value="NTT Unique">NTT Unique</SelectItem>
              </SelectContent>
            </Select>
            <Select value={customerSegment} onValueChange={setCustomerSegment}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Segment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Segments</SelectItem>
                <SelectItem value="Enterprise">Enterprise</SelectItem>
                <SelectItem value="Corporate">Corporate</SelectItem>
              </SelectContent>
            </Select>
            <Select value={moveAccount} onValueChange={setMoveAccount}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Move Account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Yes">Move Account</SelectItem>
                <SelectItem value="No">Not Move Account</SelectItem>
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
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-muted-foreground" />
              {data?.total || 0} AMS Customers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="overflow-x-auto">
              <Table className="min-w-[1100px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[200px]">NTT Customer</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[180px]">SAP Customer</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Country</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Category</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Segment</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Move Acct</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Cloud</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Pipeline</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Contract Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data?.map((a: any, i: number) => (
                    <TableRow key={i} data-testid={`row-ams-${i}`}>
                      <TableCell className="font-medium text-sm">{a.nttCustomerName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{a.sapCustomerName || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{a.country}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.category === "Matched" ? "default" : "secondary"} className="text-xs">
                          {a.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.customerSegment === "Enterprise" ? "default" : "outline"} className="text-xs">
                          {a.customerSegment}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.moveAccount === "Yes" ? "default" : "outline"} className="text-xs">
                          {a.moveAccount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {a.moveToCloud === "Yes" ? (
                          <Cloud className="w-4 h-4 text-green-600 dark:text-green-400" />
                        ) : (
                          <CloudOff className="w-4 h-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.pipelineSAPCRM === "Yes" ? "default" : "outline"} className="text-xs">
                          {a.pipelineSAPCRM}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {formatContractValue(a.amsContractValue)}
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
