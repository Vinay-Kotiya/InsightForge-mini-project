import type { Metadata } from "next";

import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/layouts/app-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | InsightForge",
  },
  description:
    "Manage feedback datasets, AI synthesis workflows, human review, and finalized reports.",
};

type DashboardLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="min-w-0 bg-background">
        <AppHeader />

        <main className="flex-1">
          <div className="mx-auto w-full max-w-[1600px] space-y-8 p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
