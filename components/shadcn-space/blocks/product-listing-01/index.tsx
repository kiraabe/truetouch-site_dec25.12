"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CandidateProfileDialog } from "@/components/shadcn-space/blocks/product-category-04/candidate-profile-dialog";
import { ProductCard } from "@/components/shadcn-space/blocks/product-listing-01/product-card";
import { useApi } from "@/hooks/use-api";
import { getCandidates, type CandidateSummary } from "@/lib/api";
import { useLocalization } from "@/lib/localization";

export default function ProductListing() {
  const { locale, t } = useLocalization();
  const [selected, setSelected] = useState<CandidateSummary | null>(null);
  const { data } = useApi(() => getCandidates({ limit: 12 }, locale), [locale]);

  return (
    <section className="py-12 md:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">{t("Meet Our Candidates")}</h2>
          <Link href="/candidates/" className="flex items-center gap-2 text-sm font-medium group">
            {t("See more")}
            <ArrowRight className="size-4 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
        <div className="w-full overflow-x-auto">
          <div className="flex gap-6">
            {data?.data.map((candidate) => (
              <div key={candidate.id} className="w-full min-w-67.5 max-w-67.5 shrink-0">
                <ProductCard candidate={candidate} onSelect={setSelected} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <CandidateProfileDialog candidate={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
