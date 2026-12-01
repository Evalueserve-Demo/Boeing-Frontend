import type { DashboardFilters } from "@/types/dashboard";
import type { ApprovalListParams } from "@/types/approvals";
import type { MailListParams } from "@/types/mailbox";

/** Every query key in the app comes from here, so invalidation stays predictable. */
export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    section: (section: string, filters: DashboardFilters) => ["dashboard", section, filters] as const,
    evaluations: (filters: DashboardFilters, page: number) => ["dashboard", "evaluations", filters, page] as const,
  },
  approvals: {
    all: ["approvals"] as const,
    lists: ["approvals", "list"] as const,
    list: (params: ApprovalListParams) => ["approvals", "list", params] as const,
    detail: (id: string) => ["approvals", "detail", id] as const,
  },
  mailbox: {
    all: ["mailbox"] as const,
    list: (params: MailListParams) => ["mailbox", "list", params] as const,
    detail: (id: string) => ["mailbox", "detail", id] as const,
  },
};

export const STALE = { short: 30_000, reference: 5 * 60_000 } as const;
