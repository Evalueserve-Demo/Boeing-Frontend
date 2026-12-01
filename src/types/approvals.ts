export type ApprovalStatus = "pending" | "approved" | "rejected";
export type ApprovalGroup = "today" | "yesterday" | "last7" | "older";

export interface Attachment {
  name: string;
  size: string;
  kind: "sheet" | "pdf";
}
export interface ThreadMessage {
  from: string;
  time: string;
  body: string;
  subject?: string;
  to?: string;
  attachments?: Attachment[];
}
export interface Rejection {
  reason: string;
  by: string;
  at: string;
}

export interface ApprovalSummary {
  id: string;
  title: string;
  invoice: string;
  supplier: string;
  amount?: string;
  owner?: string;
  status: ApprovalStatus;
  group: ApprovalGroup;
  /** ISO timestamp, used for sorting */
  receivedAt: string;
  timeLabel: string;
  preview: string;
  resolvedBy?: string;
  resolvedLabel?: string;
}

export interface ApprovalDetail extends ApprovalSummary {
  contact: { name: string; email: string; role?: string; initials: string };
  receivedFull: string;
  paymentTag?: { label: string; reference: string };
  /** Sanitized HTML (b, i, u, ul, li, br, div, p) */
  draftHtml: string;
  originalDraftHtml: string;
  attachments: Attachment[];
  summary?: string;
  logs: string[];
  thread: ThreadMessage[];
  rejection?: Rejection;
  completedLabel?: string;
  feedback?: "up" | "down" | null;
}

export type ApprovalSort = "newest" | "oldest";
export type ApprovalRange = "all" | "today" | "7d";

export interface ApprovalListParams {
  status: ApprovalStatus | "all";
  sort: ApprovalSort;
  range: ApprovalRange;
}

export const REJECT_REASONS = ["Duplicate invoice", "Missing tax ID", "Invoice mismatch", "Other"] as const;
export type RejectReason = (typeof REJECT_REASONS)[number];
