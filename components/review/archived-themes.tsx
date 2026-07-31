import { Archive, History } from "lucide-react";

import { ThemeCard } from "@/components/synthesis/theme-card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { ReviewTheme } from "@/lib/review/types";

type ArchivedThemesProps = {
  themes: ReviewTheme[];
};

export function ArchivedThemes({ themes }: ArchivedThemesProps) {
  if (themes.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="archived-themes-heading" className="pt-2">
      <Accordion className="overflow-hidden rounded-2xl border border-border/70 bg-muted/10 shadow-sm">
        <AccordionItem value="archived-themes" className="border-none">
          <AccordionTrigger className="group px-5 py-4 hover:no-underline sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-4 text-left">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background text-muted-foreground shadow-sm transition-all duration-200 group-hover:border-primary/20 group-hover:text-primary">
                <Archive className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p id="archived-themes-heading" className="font-semibold">
                    Archived themes
                  </p>

                  <Badge variant="secondary" className="rounded-full">
                    {themes.length}
                  </Badge>
                </div>

                <p className="mt-1 text-sm font-normal leading-5 text-muted-foreground">
                  Source themes replaced through merge or split operations and
                  preserved for audit history.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-xs font-normal text-muted-foreground sm:flex">
                <History className="size-3.5" />
                Audit only
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="border-t bg-muted/15">
            <div className="space-y-4 p-4 sm:p-6">
              <div className="rounded-xl border border-dashed bg-background/70 p-4 text-sm leading-6 text-muted-foreground">
                Archived themes are excluded from active review and final
                reports. They remain visible to preserve the complete review
                trail.
              </div>

              <div className="space-y-4 opacity-80">
                {themes.map((theme) => (
                  <ThemeCard key={theme.id} theme={theme} compact />
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
