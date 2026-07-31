import Link from "next/link";
import {
  FileBarChart,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
} from "lucide-react";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Datasets",
    href: "/datasets",
    icon: FolderKanban,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: FileBarChart,
  },
];

export function AppSidebar() {
  return (
    <aside
      className="hidden min-h-screen w-64 border-r bg-muted/20 md:block"
      data-app-sidebar
    >
      <div className="flex h-16 items-center gap-3 border-b px-6">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <MessageSquareText className="size-5" />
        </div>

        <div>
          <p className="font-semibold">InsightForge</p>
          <p className="text-xs text-muted-foreground">Feedback synthesis</p>
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon className="size-4" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
