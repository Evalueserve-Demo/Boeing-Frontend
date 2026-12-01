import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ChartCard from "@/components/common/ChartCard";
import CardFooter from "@/components/common/CardFooter";
import QueryState from "@/components/common/QueryState";
import { TableSkeleton } from "@/components/skeletons";
import { useEvaluations } from "../hooks/useDashboardQueries";
import type { DashboardFilters } from "@/types/dashboard";

const PAGE_SIZE = 4;

export default function EvaluationTable({ filters }: { filters: DashboardFilters }) {
  const [page, setPage] = useState(1);
  const query = useEvaluations(filters, page, PAGE_SIZE);
  return (
    <div id="evaluation-examples" className="scroll-mt-6">
      <ChartCard title="Evaluation examples" subtitle="Human-labeled sample records · Selected period">
        <QueryState
          query={query}
          what="evaluation examples"
          skeleton={<TableSkeleton rows={PAGE_SIZE} cols={4} />}
          isEmpty={(d) => d.total === 0}
          empty={{ title: "No evaluations yet", message: "No evaluation data available", hint: "Choose a different period or add evaluations." }}
        >
          {(d) => {
            const pages = Math.max(1, Math.ceil(d.total / d.pageSize));
            return (
              <div className={`flex flex-col gap-space-8 transition-opacity ${query.isPlaceholderData ? "opacity-60" : ""}`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-color-background text-color-text">
                      <tr>
                        {["EXAMPLE", "ACTUAL", "PREDICTED", "RESULT"].map((h) => (
                          <th key={h} scope="col" className="px-2 py-3 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {d.items.map((row) => {
                        const ok = row.actual === row.predicted;
                        return (
                          <tr key={row.id} className="border-b border-color-border last:border-0">
                            <td className="px-2 py-4 text-color-text">{row.id}</td>
                            <td className="px-2 py-4 text-color-text">{row.actual}</td>
                            <td className="px-2 py-4 text-color-text">{row.predicted}</td>
                            <td className={`px-2 py-4 font-medium ${ok ? "text-color-text" : "text-color-ambertext"}`}>{ok ? "Correct" : "Mismatch"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <nav aria-label="Evaluation pages" className="flex items-center justify-end gap-2 text-xs text-color-secondary">
                  <span>
                    Page {d.page} of {pages}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-md border border-color-border p-1.5 disabled:opacity-40 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={page >= pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-md border border-color-border p-1.5 disabled:opacity-40 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
                <CardFooter updatedAt={d.updatedAt} />
              </div>
            );
          }}
        </QueryState>
      </ChartCard>
    </div>
  );
}
