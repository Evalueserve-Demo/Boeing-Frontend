import { createFileRoute } from "@tanstack/react-router";
import DashboardPage from "@/features/dashboard/DashboardPage";
import { parseFilters } from "@/features/dashboard/filters";
import type { DashboardFilters } from "@/types/dashboard";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): Partial<DashboardFilters> & { mock?: string } => ({
    ...parseFilters(search),
    ...(typeof search["mock"] === "string" ? { mock: search["mock"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Agent Performance · MailOps" },
      { name: "description", content: "How MailOps AI classifies email, investigates payments and prepares replies." },
      { property: "og:title", content: "Agent Performance · MailOps" },
      { property: "og:description", content: "How MailOps AI classifies email, investigates payments and prepares replies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filters = parseFilters(search);
  return (
    <DashboardPage
      filters={filters}
      onFilterChange={(patch) => void navigate({ search: (prev) => { const { from: _f, to: _t, ...rest } = prev; return { ...rest, ...patch }; }, replace: true })}
    />
  );
}
