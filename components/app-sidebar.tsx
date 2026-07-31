"use client";

import * as React from "react";
import { Database, FileCheck2, Gauge, Sparkles } from "lucide-react";

import { NavMain } from "@/components/nav-main";

import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

const sidebarData = {
  user: {
    name: "Vinay Kotiya",
    email: "Full-Stack Developer",
    avatar: "",
  },

  teams: [
    {
      name: "InsightForge",
      logo: Sparkles,
      plan: "Feedback Intelligence",
    },
  ],

  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Gauge,
      items: [],
    },
    {
      title: "Datasets",
      url: "/datasets",
      icon: Database,
      items: [
        {
          title: "All datasets",
          url: "/datasets",
        },
        {
          title: "Upload feedback",
          url: "/datasets/new",
        },
      ],
    },
    {
      title: "Reports",
      url: "/reports",
      icon: FileCheck2,
      items: [
        {
          title: "Final reports",
          url: "/reports",
        },
      ],
    },
  ],

  // projects: [
  //   {
  //     name: "Upload CSV",
  //     url: "/datasets/new",
  //     icon: Plus,
  //   },
  //   {
  //     name: "Review themes",
  //     url: "/datasets",
  //     icon: MessageSquareText,
  //   },
  //   {
  //     name: "Historical themes",
  //     url: "/historical-themes",
  //     icon: History,
  //   },
  // ],

  // systemItems: [
  //   {
  //     name: "Workflow health",
  //     url: "/api/health",
  //     icon: Activity,
  //   },
  //   {
  //     name: "AI synthesis",
  //     url: "/api/health/ai",
  //     icon: Sparkles,
  //   },
  //   {
  //     name: "Settings",
  //     url: "/settings",
  //     icon: Settings2,
  //   },
  // ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      collapsible="icon"
      variant="inset"
      className="border border-r-2"
      {...props}
    >
      <SidebarHeader>
        <TeamSwitcher teams={sidebarData.teams} />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={sidebarData.navMain} />

        {/* <NavProjects label="Workspace" projects={sidebarData.projects} /> */}

        {/* <NavProjects label="System" projects={sidebarData.systemItems} /> */}
      </SidebarContent>

      {/* <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter> */}

      <SidebarRail />
    </Sidebar>
  );
}
