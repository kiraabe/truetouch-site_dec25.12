"use client";

import { useEffect, useState } from "react";
import { useLocalization, type Locale } from "@/lib/localization";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/landing/section-heading";
import { useApi } from "@/hooks/use-api";
import { getCandidates } from "@/lib/api";
import type { CandidateSummary, Paginated } from "@/lib/api";
import { CandidateCard } from "./candidate-card";
import { CandidateProfileDialog } from "./candidate-profile-dialog";

const ease = [0.21, 0.47, 0.32, 0.98] as const;
const loadCandidates = (locale: Locale) => {
  const params = new URLSearchParams(window.location.search);
  const hasSearch = ["profession", "country", "skill"].some((key) => Boolean(params.get(key)));
  return getCandidates({
    limit: hasSearch ? 500 : 4,
    profession: params.get("profession") ?? undefined,
    country: params.get("country") ?? undefined,
    skill: params.get("skill") ?? undefined,
  }, locale);
};

const Candidates = ({ initial = null }: { initial?: Paginated<CandidateSummary> | null } = {}) => {
  const { locale, t } = useLocalization();
  const [selected, setSelected] = useState<CandidateSummary | null>(null);
  const [candidateQuery, setCandidateQuery] = useState("");
  const { data, loading, error } = useApi(() => loadCandidates(locale), [locale], initial);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const candidateParams = new URLSearchParams();
    for (const key of ["profession", "country", "skill"]) {
      const value = params.get(key);
      if (value) candidateParams.set(key, value);
    }
    const query = candidateParams.toString();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCandidateQuery(query ? `?${query}` : "");
  }, []);

  const all: CandidateSummary[] = data?.data ?? [];
  const visible = [...all].sort((a, b) => a.full_name.localeCompare(b.full_name));

  return (
    <section
      id="candidates"
      className="scroll-mt-16 border-t py-12 md:py-20 lg:py-24 bg-background overflow-hidden dark-pattern"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <SectionHeading
              align="center"
              eyebrow="AVAILABLE CANDIDATES"
              title="Meet Our Candidates"
              description="Browse by profession, then tell us who you need."
              descriptionSize="compact"
            />
            <div className="flex justify-end">
              <Link href={`/candidates/${candidateQuery}`} className="group inline-flex items-center gap-2 text-sm font-medium">
                {t("See all")}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          <div className="w-full">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {loading &&
                Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
                ))}
              {visible.slice(0, candidateQuery ? visible.length : 4).map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.2 + Math.min(index, 4) * 0.1,
                    ease,
                  }}
                >
                  <CandidateCard candidate={candidate} onSelect={setSelected} />
                </motion.div>
              ))}
            </div>
            {!loading && error && (
              <p className="py-12 text-center text-sm text-muted-foreground" role="status">
                {t("Candidates are temporarily unavailable. Please try again later.")}
              </p>
            )}
            {!loading && !error && visible.length === 0 && (
              <p className="py-12 text-center text-sm text-muted-foreground" role="status">
                {t("No candidates are currently available.")}
              </p>
            )}
          </div>
        </div>
      </div>
      <CandidateProfileDialog
        candidate={selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
};

export default Candidates;
