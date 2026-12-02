/**
 * THE ONLY FILE TO CHANGE WHEN THE REAL DASHBOARD API IS READY.
 * - DASHBOARD_ENDPOINT: path of the single dashboard API.
 * - DashboardApiResponse: the JSON shape that API returns.
 * - mapDashboardResponse: turns that JSON into what each dashboard card shows.
 * Keys the API doesn't send yet are marked MISSING and show "—".
 */
import type { HealthMetric, KpiMetric, TicketInsights } from "@/types/dashboard";

export const DASHBOARD_ENDPOINT = "/dashboard/summary";

export interface DashboardSummaryItem {
  date: string;
  generated_at: string;
  totals: TicketInsights["totals"];
  by_hour?: { hour: number; mails: number }[];
  not_picked_reasons?: { reason: string; count: number }[];
  identifiers_found: { ids: number; mails: number }[];
  found_in: { location: string; occurrences: number }[];
  confidence?: { score: number; mails: number }[];
  classification_seconds?: { p50: number; p90: number; max: number };
  // MISSING from the API today — add here when available:
  success_rate?: number; // 0–100
  failure_rate?: number; // 0–100
}

// Latest is flat; All contains the authoritative aggregate and daily reports.
export type DashboardApiResponse = DashboardSummaryItem | {
  all: DashboardSummaryItem;
  days?: DashboardSummaryItem[];
};

export interface DashboardData {
  updatedAt: string;
  overview: { items: KpiMetric[] };
  health: { items: HealthMetric[] };
  ticketInsights: TicketInsights;
}

const NA = "—";
const secs = (s?: number) => (s === undefined ? NA : `${s.toFixed(1)}s`);
const pct = (v?: number) => (v === undefined ? NA : `${v.toFixed(1)}%`);

export function mapDashboardResponse(response: DashboardApiResponse): DashboardData {
  const r = "all" in response ? response.all : response;
  const cs = r.classification_seconds;
  return {
    updatedAt: r.generated_at,
    overview: {
      items: [
        {
          id: "received", label: "Emails Received", value: r.totals.mails.toLocaleString(),
          description: "All emails arriving in the selected period.", context: r.date === "all" ? "All reporting days" : `Report date ${r.date}`, contextTone: "primary",
          help: { title: "Emails Received", meaning: "Count of emails received.", why: "Volume baseline for every other metric.", formula: "totals.mails", source: "Dashboard API" },
        },
        {
          id: "avgTurnaround", label: "Median Classification Time", value: secs(cs?.p50),
          description: "Half of emails are classified this fast.", context: `Slowest ${secs(cs?.max)}`, contextTone: "teal",
          help: { title: "Median Classification Time", meaning: "50th percentile of classification time.", why: "Typical speed.", formula: "classification_seconds.p50", source: "Dashboard API" },
        },
        {
          id: "p95Turnaround", label: "P90 Classification Time", value: secs(cs?.p90),
          description: "90% of emails are classified this fast.", context: "Helps reveal slower cases", contextTone: "neutral",
          help: { title: "P90 Classification Time", meaning: "90th percentile of classification time.", why: "Exposes slow outliers.", formula: "classification_seconds.p90", source: "Dashboard API" },
        },
      ],
    },
    health: {
      items: [
        { id: "success", label: "Success Rate", value: pct(r.success_rate), description: "Technical completion rate.", tone: "teal",
          help: { title: "Success Rate", meaning: "Share of runs completed without a technical error.", why: "Reliability, not AI correctness.", formula: "success_rate", source: "Dashboard API (not sent yet)" } },
        { id: "failure", label: "Failure Rate", value: pct(r.failure_rate), description: "Processing errors, not bad labels.", tone: "red",
          help: { title: "Failure Rate", meaning: "Share of runs that ended with a processing error.", why: "Spikes mean outages or bad input.", formula: "failure_rate", source: "Dashboard API (not sent yet)" } },
      ],
    },
    ticketInsights: { totals: r.totals, identifiers_found: r.identifiers_found, found_in: r.found_in },
  };
}
