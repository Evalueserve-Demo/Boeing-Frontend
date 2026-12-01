import QueryState from "@/components/common/QueryState";
import SectionHeading from "@/components/common/SectionHeading";
import { CardGridSkeleton } from "@/components/skeletons";
import KpiCard from "./KpiCard";
import { useOverview, useTicketInsights } from "../hooks/useDashboardQueries";
import { ticketRate } from "../ticket-insights";
import type { DashboardFilters } from "@/types/dashboard";

const HIDDEN = new Set(["draftReady", "escalations", "coverage"]);
const grid = "grid grid-cols-1 gap-space-16 md:grid-cols-2 xl:grid-cols-4";

export default function AutomationOverview({ filters }: { filters: DashboardFilters }) {
  const query = useOverview(filters);
  const tickets = useTicketInsights(filters);
  return (
    <section className="flex flex-col gap-space-16" aria-labelledby="automation-overview">
      <div id="automation-overview">
        <SectionHeading
          title="Automation overview"
        />
      </div>
      <div className={grid}>
      <QueryState
        query={query}
        what="automation overview"
        skeleton={<CardGridSkeleton count={3} className="contents" />}
        isEmpty={(d) => d.items.length === 0}
        empty={{ title: "No activity yet", message: "No emails in this period", hint: "Choose a different date range or mailbox." }}
      >
        {(d) => (
          <>
            {d.items.filter((m) => !HIDDEN.has(m.id)).map((m) => (
              <KpiCard key={m.id} metric={m} updatedAt={d.updatedAt} />
            ))}
          </>
        )}
      </QueryState>
      <QueryState
        query={tickets}
        what="payment-related mails"
        skeleton={<CardGridSkeleton count={1} className="contents" />}
        isEmpty={(d) => d.totals.mails === 0}
        empty={{ title: "No payment data", message: "No emails in this period", hint: "Choose a different range." }}
      >
        {(d) => (
          <KpiCard
            updatedAt={d.updatedAt}
            metric={{
              id: "paymentRelated",
              label: "Payment related",
              value: String(d.totals.payment_related),
              description: "Payment-related mails",
              context: `${ticketRate(d, "payment_related").toFixed(1)}% of ${d.totals.mails} mails`,
              contextTone: "primary",
              help: {
                title: "Payment related",
                meaning: "Emails identified as payment-related in the selected range.",
                why: "Shows the payment-related share of incoming mail.",
                formula: "payment_related / mails × 100",
                source: "Ticket insights totals for the selected range.",
              },
            }}
          />
        )}
      </QueryState>
      </div>
    </section>
  );
}
