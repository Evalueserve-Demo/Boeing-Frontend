import IdentifierBarChart from "./IdentifierBarChart";
import IdentifierLocationPieChart from "./IdentifierLocationPieChart";
import ChartCard from "@/components/common/ChartCard";
import CardFooter from "@/components/common/CardFooter";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import QueryState from "@/components/common/QueryState";
import { ChartSkeleton } from "@/components/skeletons";
import { useTicketInsights } from "../hooks/useDashboardQueries";
import { identifierShares, locationShares, ticketRate } from "../ticket-insights";
import { toneFill } from "@/lib/tone";
import type { DashboardFilters, TicketInsights as Insights, Tone } from "@/types/dashboard";

const totals: { key: keyof Insights["totals"]; label: string; tone: Tone; help: string }[] = [
  { key: "payment_related", label: "Payment related", tone: "primary", help: "Payment-related mails divided by total mails × 100." },
  { key: "picked_up", label: "Picked up", tone: "teal", help: "Picked-up mails divided by total mails × 100." },
  { key: "guardrail_blocked", label: "Spam", tone: "amber", help: "Spam mails divided by total mails × 100." },
  { key: "identifier_valid", label: "Identifier valid", tone: "primary", help: "Mails with a valid identifier divided by total mails × 100." },
  { key: "multiple_invoices", label: "Multiple invoices", tone: "teal", help: "Mails with multiple invoices divided by total mails × 100." },
];

export default function TicketInsights({ filters }: { filters: DashboardFilters }) {
  const query = useTicketInsights(filters);
  return (
    <ChartCard title="Ticket insights"
      subtitle={query.data ? `${query.data.totals.mails} mails · Selected period` : "Mails · Selected period"}
      help="Each percentage is the metric count divided by total mails × 100.">
      <QueryState query={query} what="ticket insights" skeleton={<ChartSkeleton height={280} />}
        isEmpty={(data) => data.totals.mails === 0}
        empty={{ title: "No tickets", message: "No mails in this period", hint: "Choose a different range." }}>
        {(data) => (
          <div className="flex flex-1 flex-col gap-space-16">
            <ul className="flex flex-col gap-space-16 pt-space-8">
              {totals.map(({ key, label, tone, help }) => (
                <li key={key} className="flex flex-col gap-space-8">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3">
                    <span className="text-xs font-medium text-color-text">{label}</span>
                    <MetricHelpButton help={help} label={label} />
                    <span className="whitespace-nowrap text-xs font-medium tabular-nums text-color-text">
                      {data.totals[key]} · {Number(ticketRate(data, key).toFixed(1))}%
                    </span>
                  </div>
                  <div role="img" aria-label={`${label}: ${data.totals[key]} mails · ${Number(ticketRate(data, key).toFixed(1))}%`}
                    className="h-2 w-full overflow-hidden rounded-full bg-color-bluetint">
                    <div className={`h-full rounded-full ${toneFill[tone]}`} style={{ width: `${ticketRate(data, key)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <CardFooter updatedAt={data.updatedAt} />
          </div>
        )}
      </QueryState>
    </ChartCard>
  );
}

export function IdentifierGraphs({ filters }: { filters: DashboardFilters }) {
  const query = useTicketInsights(filters);
  return (
    <div className="grid grid-cols-1 gap-space-16 lg:grid-cols-2">
      <ChartCard title="Identifiers found" subtitle={query.data ? `Share of ${query.data.totals.mails} mails` : "Share of mails"}
        help="Mails grouped by the number of identifiers found. Percentages are based on the total mail count.">
        <QueryState query={query} what="identifier counts" skeleton={<ChartSkeleton height={280} />}
          isEmpty={(data) => data.identifiers_found.length === 0}
          empty={{ title: "No identifier data", message: "No mails in this period", hint: "Choose a different range." }}>
          {(data) => (
            <div className="flex flex-1 flex-col gap-space-16">
              <IdentifierBarChart rows={identifierShares(data).map((row) => ({
                label: `${row.ids} ${row.ids === 1 ? "identifier" : "identifiers"}`,
                count: row.mails, unit: "mails", share: row.share, tone: row.ids === 0 ? "amber" : row.ids === 1 ? "primary" : "teal",
                help: `Mails with ${row.ids} ${row.ids === 1 ? "identifier" : "identifiers"} divided by total mails × 100.`,
              }))} />
              <CardFooter updatedAt={data.updatedAt} />
            </div>
          )}
        </QueryState>
      </ChartCard>
      <ChartCard title="Where identifiers were found" className="[&_h3]:whitespace-normal"
        subtitle={query.data ? `Share of ${query.data.found_in.reduce((sum, row) => sum + row.occurrences, 0)} identifier occurrences` : "Share of identifier occurrences"}
        help="Body and subject percentages use total identifier occurrences, not mail count. A mail can contain multiple occurrences.">
        <QueryState query={query} what="identifier locations" skeleton={<ChartSkeleton height={280} />}
          isEmpty={(data) => data.found_in.length === 0}
          empty={{ title: "No location data", message: "No identifiers found in this period", hint: "Choose a different range." }}>
          {(data) => (
            <div className="flex flex-1 flex-col gap-space-16">
              <IdentifierLocationPieChart rows={locationShares(data).map((row) => ({
                label: row.location === "EMAIL_BODY" ? "Email body" : row.location === "EMAIL_SUBJECT" ? "Email subject" : row.location,
                count: row.occurrences, unit: "occurrences", share: row.share,
                tone: row.location === "EMAIL_BODY" ? "teal" : "primary",
              }))} />
              <CardFooter updatedAt={data.updatedAt} />
            </div>
          )}
        </QueryState>
      </ChartCard>
    </div>
  );
}