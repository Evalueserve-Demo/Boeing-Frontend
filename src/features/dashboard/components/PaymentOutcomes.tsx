import { Link } from "@tanstack/react-router";
import ChartCard from "@/components/common/ChartCard";
import CardFooter from "@/components/common/CardFooter";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import QueryState from "@/components/common/QueryState";
import { ChartSkeleton } from "@/components/skeletons";
import { toneFill, toneStroke } from "@/lib/tone";
import { usePayments } from "../hooks/useDashboardQueries";
import type { DashboardFilters, PaymentOutcome } from "@/types/dashboard";

const R = 46;
const C = 2 * Math.PI * R;

function Donut({ outcomes, total }: { outcomes: PaymentOutcome[]; total: number }) {
  let offset = 0;
  return (
    <div className="relative mx-auto h-56 w-56">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label="Payment outcomes breakdown">
        {outcomes.map((o) => {
          const len = (o.share / 100) * C;
          const el = (
            <circle
              key={o.status}
              cx="60"
              cy="60"
              r={R}
              fill="none"
              stroke={toneStroke[o.tone]}
              strokeWidth="14"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold text-color-text">{total.toLocaleString("en-US")}</span>
        <span className="text-xs text-color-secondary">total cases</span>
      </div>
    </div>
  );
}

export default function PaymentOutcomes({ filters }: { filters: DashboardFilters }) {
  const query = usePayments(filters);
  return (
    <ChartCard title="Payment Outcomes" subtitle="Payment investigation results" help="Final status of each payment investigation in the sample cohort.">
      <QueryState
        query={query}
        what="payment outcomes"
        skeleton={<ChartSkeleton height={420} />}
        isEmpty={(d) => d.outcomes.length === 0}
        empty={{ title: "No payment cases", message: "No payment investigations in this period", hint: "Choose a different date range." }}
      >
        {(d) => (
          <div className="flex flex-1 flex-col gap-space-16">
            <Donut outcomes={d.outcomes} total={d.total} />
            <ul className="flex flex-col gap-3">
              {d.outcomes.map((o) => (
                <li key={o.status} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3">
                  <span className={`h-2 w-2 rounded-full ${toneFill[o.tone]}`} />
                  <span className="text-xs font-medium text-color-text">{o.status}</span>
                  <MetricHelpButton help={o.help} label={o.status} />
                  <span className="w-10 text-right text-xs font-semibold tabular-nums text-color-text">{o.share}%</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-color-secondary">Sample cohort · {d.total.toLocaleString("en-US")} payment cases</p>
            <Link
              to="/mailbox/$view"
              params={{ view: "all" }}
              className="flex h-10 items-center rounded-md border border-color-border px-3 text-xs font-medium text-color-primary transition-colors hover:bg-color-bluetint outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
            >
              Explore Cases
            </Link>
            <CardFooter updatedAt={d.updatedAt} />
          </div>
        )}
      </QueryState>
    </ChartCard>
  );
}
