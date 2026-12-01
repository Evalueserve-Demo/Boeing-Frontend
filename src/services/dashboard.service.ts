import { apiClient } from "@/lib/api/client";
import type {
  ClassificationQuality,
  DashboardFilters,
  EscalationBreakdown,
  EvaluationExample,
  HealthMetric,
  KpiMetric,
  Paginated,
  PaymentOutcomes,
  WithMeta,
} from "@/types/dashboard";
import { DASHBOARD_ENDPOINT, mapDashboardResponse, type DashboardApiResponse } from "./dashboard.api";

type Opts = { filters: DashboardFilters; signal?: AbortSignal };
const get = async <T>(url: string, { filters, signal }: Opts, extra?: Record<string, unknown>) =>
  (await apiClient.get<WithMeta<T>>(url, { params: { ...filters, ...extra }, ...(signal ? { signal } : {}) })).data;

export const dashboardService = {
  /** Single dashboard API; every card reads from this. */
  summary: async ({ filters, signal }: Opts) =>
    mapDashboardResponse((await apiClient.get<DashboardApiResponse>(DASHBOARD_ENDPOINT, { params: filters, ...(signal ? { signal } : {}) })).data),
  ticketInsights: async (o: Opts) => { const d = await dashboardService.summary(o); return { ...d.ticketInsights, updatedAt: d.updatedAt }; },
  overview: (o: Opts) => get<{ items: KpiMetric[] }>("/dashboard/overview", o),
  health: (o: Opts) => get<{ items: HealthMetric[] }>("/dashboard/health", o),
  escalations: (o: Opts) => get<EscalationBreakdown>("/dashboard/escalations", o),
  payments: (o: Opts) => get<PaymentOutcomes>("/dashboard/payments", o),
  quality: (o: Opts) => get<ClassificationQuality>("/dashboard/quality", o),
  evaluations: (o: Opts & { page: number; pageSize: number }) =>
    get<Paginated<EvaluationExample>>("/dashboard/evaluations", o, { page: o.page, pageSize: o.pageSize }),
};
