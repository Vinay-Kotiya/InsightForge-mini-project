"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type Team = {
  name: string;
  logo: LucideIcon;
  plan: string;
};

type TeamSwitcherProps = {
  teams: Team[];
};

export function TeamSwitcher({ teams }: TeamSwitcherProps) {
  const activeTeam = teams[0] ?? null;

  if (!activeTeam) {
    return null;
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="cursor-default rounded-xl transition-colors hover:bg-sidebar-accent"
          tooltip={`${activeTeam.name} — ${activeTeam.plan}`}
        >
          <div className="flex aspect-square size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sidebar-border bg-sidebar-primary/10 shadow-sm">
            <Image
              src="/brand/tab-logo.png"
              alt=""
              width={36}
              height={36}
              priority
              className="size-8 object-contain"
            />
          </div>

          <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">{activeTeam.name}</span>

            <span className="truncate text-xs text-sidebar-foreground/60">
              {activeTeam.plan}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
