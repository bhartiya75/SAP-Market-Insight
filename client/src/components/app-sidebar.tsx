import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard, Shield, Building2, Users, BarChart3, Target, Crosshair, Server, Rocket, Download,
} from "lucide-react";
import { useState } from "react";

const pipelineItems = [
  { title: "Executive Summary", url: "/", icon: LayoutDashboard },
  { title: "NTT DATA Capabilities", url: "/capabilities", icon: Shield },
  { title: "Existing Customers", url: "/customers", icon: Users },
  { title: "AMS Install Base", url: "/ams-customers", icon: Server },
  { title: "SAP Prospects", url: "/prospects", icon: Building2 },
  { title: "SAP Market Analysis", url: "/market-analysis", icon: BarChart3 },
  { title: "GTM Plan", url: "/gtm-plan", icon: Rocket },
  { title: "Opportunities", url: "/opportunities", icon: Target },
  { title: "ABM Targeting", url: "/abm-targeting", icon: Crosshair },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xs">NTT</span>
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">NTT DATA</p>
            <p className="text-xs text-muted-foreground">SAP Market Analysis</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Analysis Pipeline</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {pipelineItems.map((item, index) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      data-active={isActive}
                      className={isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}
                    >
                      <Link href={item.url} data-testid={`nav-${item.url.replace('/', '') || 'dashboard'}`}>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mr-1 w-4 justify-center shrink-0">
                          {index + 1}
                        </div>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-3">
        <DownloadPptButton />
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Focus: SG, MY, ID, ANZ</p>
          <p>Segment: Large Enterprise</p>
          <p className="text-[10px]">SAP Install Base Only | FY26</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function DownloadPptButton() {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch("/api/export-ppt");
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "NTT_DATA_SAP_Market_Analysis.pptx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("PPT download error:", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      data-testid="button-download-ppt"
      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      {downloading ? "Generating PPT..." : "Download Presentation"}
    </button>
  );
}
