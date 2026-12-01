import type { ApprovalGroup, ApprovalStatus } from "@/types/approvals";

export type ApprovalView = "pending" | "approved" | "rejected" | "all";

export const viewConfig: Record<ApprovalView, { title: string; status: ApprovalStatus | "all"; sortLabel: string; showAppHeader: boolean }> = {
  pending: { title: "Supplier payment investigations", status: "pending", sortLabel: "Date", showAppHeader: false },
  approved: { title: "Resolved Cases", status: "approved", sortLabel: "Resolved", showAppHeader: true },
  rejected: { title: "Rejected Investigations", status: "rejected", sortLabel: "Rejected", showAppHeader: true },
  all: { title: "Supplier payment investigations", status: "all", sortLabel: "Date", showAppHeader: false },
};

export const groupLabels: Record<ApprovalGroup, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7: "Last 7 Days",
  older: "Older",
};
export const groupOrder: ApprovalGroup[] = ["today", "yesterday", "last7", "older"];
