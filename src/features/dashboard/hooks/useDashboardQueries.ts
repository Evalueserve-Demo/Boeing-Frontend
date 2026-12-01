import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";
import { queryKeys, STALE } from "@/lib/query/keys";
import type { DashboardFilters } from "@/types/dashboard";
import type { DashboardData } from "@/services/dashboard.api";

type Fetcher<T> = (o: { filters: DashboardFilters; signal?: AbortSignal }) => Promise<T>;

const useSection = <T>(section: string, fetcher: Fetcher<T>, filters: DashboardFilters, staleTime: number = STALE.short) =>
  useQuery({
    queryKey: queryKeys.dashboard.section(section, filters),
    queryFn: ({ signal }) => fetcher({ filters, signal }),
    staleTime,
    placeholderData: keepPreviousData,
  });

// One API call feeds every live card; each card selects its slice.
const useSummary = <T>(filters: DashboardFilters, select: (d: DashboardData) => T) =>
  useQuery({
    queryKey: queryKeys.dashboard.section("summary", filters),
    queryFn: ({ signal }) => dashboardService.summary({ filters, signal }),
    staleTime: STALE.short,
    placeholderData: keepPreviousData,
    select,
  });
const meta = <T extends object>(v: T, d: DashboardData) => ({ ...v, updatedAt: d.updatedAt });
export const useOverview = (f: DashboardFilters) => useSummary(f, (d) => meta(d.overview, d));
export const useHealth = (f: DashboardFilters) => useSummary(f, (d) => meta(d.health, d));
export const useEscalations = (f: DashboardFilters) => useSection("escalations", dashboardService.escalations, f);
export const usePayments = (f: DashboardFilters) => useSection("payments", dashboardService.payments, f);
export const useTicketInsights = (f: DashboardFilters) => useSummary(f, (d) => meta(d.ticketInsights, d));
// Evaluation-based reference data changes rarely; operational numbers refresh more often.
export const useQuality = (f: DashboardFilters) => useSection("quality", dashboardService.quality, f, STALE.reference);

export const useEvaluations = (filters: DashboardFilters, page: number, pageSize = 4) =>
  useQuery({
    queryKey: queryKeys.dashboard.evaluations(filters, page),
    queryFn: ({ signal }) => dashboardService.evaluations({ filters, signal, page, pageSize }),
    staleTime: STALE.reference,
    placeholderData: keepPreviousData,
  });
