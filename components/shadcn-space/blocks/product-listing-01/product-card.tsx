"use client";

import "flag-icons/css/flag-icons.min.css";
import { Info, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DbImage } from "@/components/ui/db-image";
import type { CandidateSummary } from "@/lib/api";
import { useLocalization } from "@/lib/localization";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  candidate: CandidateSummary;
  onSelect: (candidate: CandidateSummary) => void;
  className?: string;
}

const statusStyles: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
};

export function ProductCard({ candidate, onSelect, className }: ProductCardProps) {
  const { t } = useLocalization();
  const { full_name, profession, nationality, nationality_code, status, skills } = candidate;

  return (
    <Card className={cn("group relative h-full gap-0 rounded-2xl border p-0 ring-0", className)}>
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted/50">
        {status && (
          <Badge
            variant="outline"
            className={cn(
              "absolute start-4 top-5 z-10 border-0 capitalize",
              statusStyles[status] ?? "bg-background text-foreground",
            )}
          >
            {t(status.charAt(0).toUpperCase() + status.slice(1))}
          </Badge>
        )}
        {nationality_code && (
          <span
            role="img"
            aria-label={nationality ?? undefined}
            title={nationality ?? undefined}
            className="absolute end-4 top-4 z-10 flex size-8 items-center justify-center rounded-full bg-background shadow-sm"
          >
            <span className={`fi fis fi-${nationality_code} size-6! rounded-full`} />
          </span>
        )}
        <DbImage
          src={candidate.profile_picture_url}
          alt={full_name}
          hideIfBroken
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            {profession && <span className="text-sm text-muted-foreground">{profession}</span>}
            <p className="line-clamp-1 text-lg font-medium text-foreground">{full_name}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8 rounded-full cursor-pointer"
              aria-label={t("View ${candidate.name} profile", { "candidate.name": full_name })}
              onClick={() => onSelect(candidate)}
            >
              <Info className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              className="size-8 rounded-full cursor-pointer"
              aria-label={t("View ${candidate.name} profile", { "candidate.name": full_name })}
              onClick={() => onSelect(candidate)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
        {skills.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill} className="rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground">
                {skill}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
