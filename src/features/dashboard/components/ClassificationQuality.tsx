import { lazy, Suspense } from "react";
import QueryState from "@/components/common/QueryState";
import ChartCard from "@/components/common/ChartCard";
import CardFooter from "@/components/common/CardFooter";
import { CardGridSkeleton, ChartSkeleton } from "@/components/skeletons";
import { formatPercent } from "@/lib/format";
import StatCard from "./StatCard";
import ConfusionMatrix from "./ConfusionMatrix";
import { useQuality } from "../hooks/useDashboardQueries";
import type { DashboardFilters } from "@/types/dashboard";

// Charting library is heavy; load it only when this section renders.
const QualityTrendChart = lazy(() => import("./QualityTrendChart"));

const grid = "grid grid-cols-1 gap-space-16 sm:grid-cols-2 xl:grid-cols-4";

export default function ClassificationQuality({ filters }: { filters: DashboardFilters }) {
  const query = useQuality(filters);
  return (
    <section className="flex flex-col gap-space-16">
      <h2 className="text-xl font-semibold text-color-text">Classification Quality</h2>
      <p className="rounded-md bg-color-bluetint px-3 py-2 text-xs font-medium text-color-primary">Human-Labeled Evaluation Data</p>
      <QueryState
        query={query}
        what="classification quality"
        skeleton={
          <div className="flex flex-col gap-space-16">
            <CardGridSkeleton count={4} compact className={grid} />
            <div className="grid grid-cols-1 gap-space-16 lg:grid-cols-2">
              <ChartSkeleton height={360} />
              <ChartSkeleton height={360} />
            </div>
          </div>
        }
        isEmpty={(d) => d.metrics.length === 0}
        empty={{ title: "No evaluations yet", message: "No evaluation data available", hint: "Choose a different period or add evaluations." }}
      >
        {(d) => (
          <div className="flex flex-col gap-space-16">
            <p className="text-xs text-color-secondary">
              Sample evaluation · {d.sampleSize.toLocaleString("en-US")} labeled cases · {d.evaluatedOn}
            </p>
            <div className={grid}>
              {d.metrics.map((m) => (
                <StatCard key={m.id} size="md" {...m} value={formatPercent(m.value)} updatedAt={d.updatedAt} />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-space-16 lg:grid-cols-2">
              <ChartCard title="Quality Trend" subtitle="Weekly evaluation periods · All metrics (%)" help="Weekly accuracy, precision, recall and F1 from human-labeled samples.">
                <Suspense fallback={<ChartSkeleton height={260} />}>
                  <QualityTrendChart trend={d.trend} metrics={d.metrics} />
                </Suspense>
                <p className="text-xs text-color-secondary">Sample weekly results · Latest values match the KPI cards.</p>
                <CardFooter updatedAt={d.updatedAt} />
              </ChartCard>
              <ChartCard
                title="Confusion Matrix"
                subtitle={`Actual rows · Predicted columns · ${d.sampleSize.toLocaleString("en-US")} cases`}
                help="How often each actual category was predicted as each category. The diagonal is correct."
              >
                <ConfusionMatrix labels={d.matrix.labels} values={d.matrix.values} />
                <CardFooter updatedAt={d.updatedAt} />
              </ChartCard>
            </div>
            <div className="flex flex-col gap-1 rounded-[10px] bg-color-bluetint p-space-16">
              <p className="text-xs font-semibold text-color-text">Classification quality ≠ processing success</p>
              <p className="text-xs text-color-secondary">
                Accuracy uses all labels. Precision, recall and F1 are macro-averaged across Payment Status, Purchase Order and Other. All evaluation and trend values are sample data.
              </p>
            </div>
          </div>
        )}
      </QueryState>
    </section>
  );
}
