import { Archive } from "lucide-react";

import { ThemeCard } from "@/components/synthesis/theme-card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { ReviewTheme } from "@/lib/review/types";

type ArchivedThemesProps = {
  themes: ReviewTheme[];
};

export function ArchivedThemes({ themes }: ArchivedThemesProps) {
  if (themes.length === 0) {
    return null;
  }

  return (
    <Accordion className="rounded-xl border px-5">
      <AccordionItem value="archived-themes" className="border-none">
        <AccordionTrigger className="hover:no-underline">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Archive className="size-4 text-muted-foreground" />
            </div>

            <div className="text-left">
              <p className="font-medium">Archived themes</p>

              <p className="text-sm font-normal text-muted-foreground">
                {themes.length} replaced{" "}
                {themes.length === 1 ? "theme" : "themes"} retained for audit
                history
              </p>
            </div>
          </div>
        </AccordionTrigger>

        <AccordionContent>
          <div className="space-y-4 pb-2">
            {themes.map((theme) => (
              <ThemeCard key={theme.id} theme={theme} compact />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
