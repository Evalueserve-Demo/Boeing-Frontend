import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query/keys";
import DashboardHeader from "./components/DashboardHeader";
import AutomationOverview from "./components/AutomationOverview";
import ProcessingHealth from "./components/ProcessingHealth";
import TicketInsights, { IdentifierGraphs } from "./components/TicketInsights";
import type { DashboardFilters } from "@/types/dashboard";

interface Props {
  filters: DashboardFilters;
  onFilterChange: (patch: Partial<DashboardFilters>) => void;
}

/** Each section owns its own query, so one slow or failing section never blanks the page. */
export default function DashboardPage({ filters, onFilterChange }: Props) {
  const qc = useQueryClient();
  const fetching = useIsFetching({ queryKey: queryKeys.dashboard.all });
  const hasData = qc.getQueriesData({ queryKey: queryKeys.dashboard.all }).some(([, d]) => d !== undefined);
  const failed = qc.getQueryCache().findAll({ queryKey: queryKeys.dashboard.all, type: "active" }).some((q) => q.state.status === "error");
  const status = failed ? "error" : fetching ? (hasData ? "refreshing" : "loading") : "idle";

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-space-32 px-4 py-space-24 sm:px-space-32 lg:px-10">
      <DashboardHeader
        filters={filters}
        onFilterChange={onFilterChange}
        status={status}
        onRefresh={() => void qc.invalidateQueries({ queryKey: queryKeys.dashboard.all })}
        onExport={() => toast("Export isn’t connected yet", { description: "It will download a CSV once your backend is wired up." })}
      />
      <AutomationOverview filters={filters} />
      <div className="grid grid-cols-1 items-start gap-space-16 lg:grid-cols-2">
        <ProcessingHealth filters={filters} />
        <TicketInsights filters={filters} />
      </div>
      <IdentifierGraphs filters={filters} />
    </div>
  );
}
