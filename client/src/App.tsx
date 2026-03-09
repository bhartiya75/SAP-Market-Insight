import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Capabilities from "@/pages/capabilities";
import Customers from "@/pages/customers";
import AMSCustomers from "@/pages/ams-customers";
import Prospects from "@/pages/prospects";
import MarketAnalysis from "@/pages/market-analysis";
import Opportunities from "@/pages/opportunities";
import ABMTargeting from "@/pages/abm-targeting";
import GTMPlan from "@/pages/gtm-plan";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/capabilities" component={Capabilities} />
      <Route path="/customers" component={Customers} />
      <Route path="/ams-customers" component={AMSCustomers} />
      <Route path="/prospects" component={Prospects} />
      <Route path="/market-analysis" component={MarketAnalysis} />
      <Route path="/gtm-plan" component={GTMPlan} />
      <Route path="/opportunities" component={Opportunities} />
      <Route path="/abm-targeting" component={ABMTargeting} />
      <Route component={NotFound} />
    </Switch>
  );
}

const sidebarStyle = {
  "--sidebar-width": "16rem",
  "--sidebar-width-icon": "3rem",
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={sidebarStyle as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              <header className="flex items-center gap-2 p-2 border-b shrink-0">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <div className="flex-1" />
                <span className="text-xs text-muted-foreground pr-2">NTT DATA Business Solutions</span>
              </header>
              <main className="flex-1 overflow-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
