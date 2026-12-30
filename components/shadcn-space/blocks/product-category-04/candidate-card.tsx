"use client"

import { DbImage } from "@/components/ui/db-image"
import { CandidateIntroVideo } from "./candidate-intro-video"
import type { CandidateSummary } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

export function CandidateCard({
  candidate,
  onSelect,
  view = "grid",
}: {
  candidate: CandidateSummary
  onSelect: (candidate: CandidateSummary) => void
  view?: "grid" | "list"
}) {
  const { t } = useLocalization()
  const visibleSkills = candidate.skills.slice(0, 3)
  const extraSkills = candidate.skills.length - visibleSkills.length
  const skillTags = [...visibleSkills, ...(extraSkills > 0 ? [`+${extraSkills}`] : [])]
  const details = [candidate.gender, candidate.religion]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(", ")


  return (
    <article
      className={`group flex w-full gap-3.5 rounded-2xl ${
        view === "list" ? "flex-row items-start border border-border bg-card p-3" : "flex-col"
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(candidate)}
        aria-label={t("View ${candidate.name} profile", { "candidate.name": candidate.full_name })}
        className={`relative block shrink-0 overflow-hidden rounded-2xl bg-muted text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          view === "list" ? "aspect-[4/3] w-40 sm:w-64 lg:w-80" : "aspect-[4/3] w-full"
        }`}
      >
        <DbImage
          src={candidate.profile_picture_url}
          alt={candidate.full_name}
          hideIfBroken
          className="h-full w-full object-contain"
        />
        {candidate.status && (
          <span className="absolute start-4 top-4 z-10 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium capitalize text-emerald-800 shadow-sm dark:bg-emerald-950 dark:text-emerald-300">
            {t(candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1))}
          </span>
        )}
        {candidate.nationality_code && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`https://flagcdn.com/${candidate.nationality_code}.svg`}
            alt={candidate.nationality ?? ""}
            title={candidate.nationality ?? undefined}
            loading="lazy"
            className="absolute end-4 top-4 h-5 w-auto rounded-[3px] shadow ring-1 ring-black/10"
          />
        )}
      </button>

      <div className={`flex min-w-0 flex-col gap-2 ${view === "list" ? "flex-1" : "w-full"}`}>
        <div className="flex w-full items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(candidate)}
            aria-label={t("View ${candidate.name} profile", { "candidate.name": candidate.full_name })}
            className="min-w-0 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="block truncate text-xl font-semibold text-foreground">{candidate.full_name}</span>
            <span className="block truncate text-sm font-medium text-foreground">{candidate.profession}</span>
          </button>
          <CandidateIntroVideo candidate={candidate} />
        </div>
        {details && <span className="block text-sm text-muted-foreground">{details}</span>}
        {candidate.monthly_salary != null && String(candidate.monthly_salary).trim() !== "" && (
          <span className="block text-sm text-muted-foreground">
            {t("Monthly salary")}: <bdi className="font-semibold text-foreground">{candidate.monthly_salary} {candidate.monthly_salary_currency}</bdi>
          </span>
        )}
        {skillTags.length > 0 && (
          <span className="flex w-full flex-wrap gap-1.5">
            {skillTags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="rounded-full border border-border bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
              >
                {tag}
              </span>
            ))}
          </span>
        )}
      </div>
    </article>
  )
}
