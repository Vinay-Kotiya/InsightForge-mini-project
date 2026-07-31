import { Badge } from "@/components/ui/badge";

export function AppHeader() {
  return (
    <header
      className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6"
      data-app-header
    >
      <div>
        <p className="text-sm font-medium">Product Feedback Intelligence</p>
        <p className="text-xs text-muted-foreground">
          Evidence-linked AI synthesis
        </p>
      </div>

      <Badge variant="secondary">MVP</Badge>
    </header>
  );
}
