"use client";

import { BookUser, FileCheck, Headset, Plane, UserSearch } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { Moment } from "@/components/shadcn-space/blocks/hero-78/data";
import { cn } from "@/lib/utils";
import { useLocalization } from "@/lib/localization";

type TimeBarProps = {
  moments: Moment[];
  active: number;
  isPlaying: boolean;
  reduceMotion: boolean;
  duration: number;
  onSelect: (index: number) => void;
};

const stepIcons = {
  recruitment: UserSearch,
  documentation: FileCheck,
  visa: BookUser,
  travel: Plane,
  aftercare: Headset,
};

const TimeBar = ({
  moments,
  active,
  isPlaying,
  reduceMotion,
  duration,
  onSelect,
}: TimeBarProps) => {
  const { t } = useLocalization();
  const isRunning = isPlaying && !reduceMotion;
  const progressPct =
    moments.length > 1 ? (active / (moments.length - 1)) * 100 : 0;

  return (
    <div
      role="group"
      aria-label={t("Recruitment stages")}
      className="relative flex w-full items-start justify-between px-2 md:px-4"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[22px] end-9 start-9 h-px bg-white/30 md:end-11 md:start-11"
      >
        <div
          className="h-full bg-[var(--primary)] transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {moments.map((moment, index) => {
        const isActive = index === active;
        const isPassed = index < active;
        const Icon = stepIcons[moment.id as keyof typeof stepIcons];

        return (
          <Button
            key={moment.id}
            variant="ghost"
            aria-pressed={isActive}
            aria-label={t("${moment.label}, ${moment.time}", {
              "moment.label": t(moment.label),
              "moment.time": moment.time,
            })}
            onClick={() => onSelect(index)}
            className={cn(
              "relative z-10 h-auto min-w-0 cursor-pointer flex-col items-center gap-1 rounded-none border-0 px-1 py-1 text-white/70 hover:bg-transparent hover:text-white dark:hover:bg-transparent",
              isActive && "text-white",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "relative flex size-9 items-center justify-center rounded-full border transition-colors",
                isActive
                  ? "border-[var(--primary)] bg-[var(--primary)] text-neutral-950"
                  : isPassed
                    ? "border-[var(--primary)] bg-neutral-900 text-[var(--primary)]"
                    : "border-white/40 bg-neutral-900 text-white/80",
              )}
            >
              <Icon className="size-4" />
              {isActive && (
                <svg
                  viewBox="0 0 32 32"
                  className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 -rotate-90"
                >
                  <circle
                    cx="16"
                    cy="16"
                    r="14"
                    fill="none"
                    strokeWidth="1.5"
                    className="stroke-white/30"
                  />
                  <motion.circle
                    key={String(isRunning)}
                    cx="16"
                    cy="16"
                    r="14"
                    fill="none"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className="stroke-[var(--primary)]"
                    initial={{ pathLength: isRunning ? 0 : 1 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: isRunning ? duration : 0,
                      ease: "linear",
                    }}
                  />
                </svg>
              )}
            </span>
            <span className="mt-1 text-xs font-semibold max-md:hidden">
              {t(moment.label)}
            </span>
          </Button>
        );
      })}
    </div>
  );
};

export default TimeBar;
