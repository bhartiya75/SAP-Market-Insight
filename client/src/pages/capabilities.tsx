import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Layers, Target, Brain, TrendingUp, Globe, Award, Shield, Users,
  Building, Server, Briefcase, Zap,
} from "lucide-react";

const iconMap: Record<string, any> = {
  "layers": Layers,
  "target": Target,
  "brain": Brain,
  "trending-up": TrendingUp,
};

function KeyFact({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="flex items-start gap-3 p-3">
      <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div>
        <p className="text-xl font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function Capabilities() {
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/capabilities"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="capabilities-loading">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-32 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;
  const { companyOverview, strategicAreas, topIndustries, services, apacPresence } = data;

  return (
    <div className="p-6 space-y-6" data-testid="capabilities-page">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">NTT DATA SAP Capabilities</h1>
        <p className="text-sm text-muted-foreground mt-1">
          What NTT DATA Business Solutions brings to the table
        </p>
      </div>

      <Card data-testid="card-company-overview">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base font-medium">Company Overview</CardTitle>
            <Badge>{companyOverview.sapPartnerStatus}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <KeyFact label="Annual Revenue" value={companyOverview.revenue} icon={TrendingUp} />
            <KeyFact label="Employees Worldwide" value={companyOverview.employees} icon={Users} />
            <KeyFact label="SAP Consultants" value={companyOverview.consultants} icon={Briefcase} />
            <KeyFact label="Global Customers" value={companyOverview.customers} icon={Building} />
            <KeyFact label="Years of Experience" value="35+" icon={Award} />
            <KeyFact label="Global Data Centers" value={String(companyOverview.datacenters)} icon={Server} />
            <KeyFact label="Countries" value={companyOverview.countries} icon={Globe} />
            <KeyFact label="NTT Group Revenue" value={companyOverview.nttGroupRevenue} icon={Shield} />
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-medium mb-3">Strategic Focus Areas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {strategicAreas.map((area: any, i: number) => {
            const Icon = iconMap[area.icon] || Zap;
            return (
              <Card key={i} data-testid={`card-strategy-${i}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">{area.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{area.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-services">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">SAP Service Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {services.map((s: any, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 text-xs font-medium text-primary">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-industries">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Core Industry Expertise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {topIndustries.map((ind: string, i: number) => (
                <Badge key={i} variant="secondary" data-testid={`badge-industry-${i}`}>
                  {ind}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-apac-presence">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Globe className="w-4 h-4 text-muted-foreground" />
            APAC Regional Presence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-medium text-sm mb-2">Australia</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{apacPresence.australia.experts} local SAP experts</p>
                <p>{apacPresence.australia.implementations} implementations</p>
                <p>{apacPresence.australia.yearsExperience} years experience</p>
                <p>{apacPresence.australia.offices} office locations</p>
              </div>
            </div>
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-medium text-sm mb-2">Indonesia</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{apacPresence.indonesia.implementations} S/4HANA implementations</p>
                <p>{apacPresence.indonesia.customers} customers</p>
                <p>{apacPresence.indonesia.consultants} consultants</p>
                <p>Service in {apacPresence.indonesia.provinces} provinces</p>
              </div>
            </div>
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-medium text-sm mb-2">Malaysia</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{apacPresence.malaysia.employees} employees</p>
                <p>{apacPresence.malaysia.s4hanaProjects} S/4HANA projects</p>
                <p>{apacPresence.malaysia.dealsWon2024} deals won in 2024</p>
                <p>{apacPresence.malaysia.customers} customers</p>
              </div>
            </div>
            <div className="p-4 rounded-md bg-muted/50">
              <h4 className="font-medium text-sm mb-2">Singapore</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Regional hub</p>
                <p>Strategic APAC presence</p>
                <p>LE client focus</p>
                <p>Cross-border delivery</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
