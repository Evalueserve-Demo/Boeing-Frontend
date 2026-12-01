import { Link } from "@tanstack/react-router";
import ChartCard from "@/components/common/ChartCard";
import CardFooter from "@/components/common/CardFooter";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import QueryState from "@/components/common/QueryState";
import { ChartSkeleton } from "@/components/skeletons";
import { toneFill } from "@/lib/tone";
import { useEscalations } from "../hooks/useDashboardQueries";
import type { DashboardFilters } from "@/types/dashboard";

const linkCls =
  "flex h-10 items-center rounded-md border border-color-border px-3 text-xs font-medium text-color-primary transition-colors hover:bg-color-bluetint outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary";

export default function EscalationReasons({ filters }: { filters: DashboardFilters }) {
  const query = useEscalations(filters);
  return (
    <ChartCard
      title="Why AI Needed Human Intervention"
      subtitle={query.data ? `${query.data.total} escalated cases · Selected period` : "Escalated cases · Selected period"}
      help="Escalated cases grouped by the reason AI handed them to a person."
    >
      <QueryState
        query={query}
        what="escalation analytics"
        skeleton={<ChartSkeleton height={300} />}
        isEmpty={(d) => d.reasons.length === 0}
        empty={{ title: "No escalations", message: "No cases needed a person in this period", hint: "That’s good news." }}
      >
        {(d) => (
          <div className="flex flex-1 flex-col gap-space-16">
            <ul className="flex flex-col gap-space-16 pt-space-8">
              {d.reasons.map((r) => (
                <li key={r.label} className="flex flex-col gap-space-8">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3">
                    <span className="truncate text-xs font-medium text-color-text">{r.label}</span>
                    <MetricHelpButton help={r.help} label={r.label} />
                    <span className="text-xs font-medium tabular-nums text-color-text">
                      {r.count} · {r.share}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-color-bluetint">
                    <div className={`h-full rounded-full ${toneFill[r.tone]}`} style={{ width: `${r.share}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            {d.insight && <p className="rounded-md bg-color-ambertint p-3 text-xs font-medium text-color-ambertext">{d.insight}</p>}
            <Link to="/approvals/$view" params={{ view: "pending" }} className={linkCls}>
              View Escalated Cases
            </Link>
            <CardFooter updatedAt={d.updatedAt} />
          </div>
        )}
      </QueryState>
    </ChartCard>
  );
}
