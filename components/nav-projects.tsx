"use client";

import Link from "next/link";

import type { LucideIcon } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type ProjectItem = {
  name: string;
  url: string;
  icon: LucideIcon;
};

type NavProjectsProps = {
  projects: ProjectItem[];
  label?: string;
};

export function NavProjects({
  projects,
  label = "Workspace",
}: NavProjectsProps) {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>

      <SidebarMenu>
        {projects.map((project) => {
          const Icon = project.icon;

          return (
            <SidebarMenuItem key={project.name}>
              <SidebarMenuButton tooltip={project.name}>
                <Link href={project.url}>
                  <Icon className="size-4" />
                  <span>{project.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
