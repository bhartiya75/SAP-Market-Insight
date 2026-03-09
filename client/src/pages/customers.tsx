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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Search, Users, Filter } from "lucide-react";

function formatRevenue(value: number): string {
  if (!value || value <= 0) return "-";
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

function getSizeBadgeVariant(size: string) {
  if (size.includes("XXL") || size.includes("XL")) return "default" as const;
  if (size.includes("L") || size.includes("M")) return "secondary" as const;
  return "outline" as const;
}

export default function Customers() {
  const [industry, setIndustry] = useState("all");
  const [search, setSearch] = useState("");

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

  return (
    <div className="p-6 space-y-5" data-testid="customers-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Existing Customer Base</h1>
        <p className="text-sm text-muted-foreground mt-1">
          NTT DATA's current SAP customer portfolio - where we've proven success
        </p>
      </div>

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
              <SelectTrigger className="w-[200px]">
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
              {data?.total || 0} Existing Customers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-card z-10 min-w-[220px]">Company Name</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">City</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Industry</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">SIC Group</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10">Size</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Revenue</TableHead>
                    <TableHead className="sticky top-0 bg-card z-10 text-right">Employees</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data?.map((c: any, i: number) => (
                    <TableRow key={i} data-testid={`row-customer-${i}`}>
                      <TableCell className="font-medium text-sm">{c.groupName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.city || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{c.industryGroup || "-"}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.sicGroup || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={getSizeBadgeVariant(c.tshirtSize)} className="text-xs">
                          {c.tshirtSize || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {formatRevenue(c.revenue)}
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {c.employees ? c.employees.toLocaleString() : "-"}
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
