"use client"

import { useLocalization } from "@/lib/localization"

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  descriptionSize?: "default" | "compact"
  align?: "left" | "center"
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  descriptionSize = "default",
  align = "center",
}: SectionHeadingProps) {
  const { t } = useLocalization()

  return (
    <div
      className={[
        "max-w-3xl",
        align === "center"
          ? "mx-auto text-center"
          : "text-start",
      ].join(" ")}
    >
      {eyebrow && (
        <p className="mb-4 text-sm font-medium text-[var(--primary)]">
          {t(eyebrow)}
        </p>
      )}

      <h2 className="text-balance text-3xl font-semibold uppercase tracking-[-0.035em] sm:text-4xl lg:text-5xl">
        {t(title)}
      </h2>

      {description && (
        <p className={`mt-5 text-pretty text-muted-foreground ${descriptionSize === "compact" ? "text-sm leading-6" : "text-base leading-7 sm:text-lg"}`}>
          {t(description)}
        </p>
      )}
    </div>
  )
}
