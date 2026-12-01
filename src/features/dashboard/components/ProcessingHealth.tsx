import { Info } from "lucide-react";
import QueryState from "@/components/common/QueryState";
import SectionHeading from "@/components/common/SectionHeading";
import { CardGridSkeleton } from "@/components/skeletons";
import StatCard from "./StatCard";
import { useHealth } from "../hooks/useDashboardQueries";
import type { DashboardFilters } from "@/types/dashboard";

const grid = "grid grid-cols-1 gap-space-16 sm:grid-cols-2";

export default function ProcessingHealth({ filters }: { filters: DashboardFilters }) {
  const query = useHealth(filters);
  return (
    <section className="flex flex-col gap-space-16">
      <SectionHeading title="Processing health" subtitle="Pipeline reliability and usage — not the correctness of the AI’s decisions." />
      <QueryState
        query={query}
        what="processing health"
        skeleton={<CardGridSkeleton count={2} compact className={grid} />}
        isEmpty={(d) => !d.items.some((m) => m.id === "success" || m.id === "failure")}
        empty={{ title: "No pipeline runs", message: "Nothing was processed in this period", hint: "Choose a different date range." }}
      >
        {(d) => (
          <div className="flex flex-col gap-space-16">
            <div className={grid}>
              {d.items.filter((m) => m.id === "success" || m.id === "failure").map((m) => (
                <StatCard key={m.id} {...m} updatedAt={d.updatedAt} />
              ))}
            </div>
            <div className="flex gap-3 rounded-[10px] bg-color-bluetint p-space-16">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-color-primary" />
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold text-color-text">Technical success is not classification accuracy.</p>
                <p className="text-xs text-color-secondary">
                  Success means the pipeline completed without an error. Classification accuracy needs a separate, human-labeled QA evaluation.
                </p>
              </div>
            </div>
          </div>
        )}
      </QueryState>
    </section>
  );
}
