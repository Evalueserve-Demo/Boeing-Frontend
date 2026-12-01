export type MailCategory = "ai-picked" | "ai-not-picked" | "spam";
export type MailView = "all" | MailCategory;
export type MailRange = "latest" | "all" | "1d" | "1w" | "1m" | "custom";
export type MailSort = "newest" | "oldest";

export interface MailAttachment {
  name: string;
  kind: "PDF" | "XLS";
  size: string;
}
export interface MailMessage {
  id: string;
  from: string;
  email: string;
  to: string;
  dateLabel: string;
  /** Plain-text paragraphs; never HTML. */
  body: string[];
  preview: string;
  sensitivity?: string;
  attachments: MailAttachment[];
}
export interface MailReference {
  type: "INVOICE" | "PO";
  value: string;
  source: string;
  validation: "VALID" | "PENDING" | "INVALID";
}

export interface MailSummary {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  timeLabel: string;
  /** ISO timestamp, used for sorting and date filtering */
  receivedAt: string;
  category: MailCategory;
  confidence: number;
  messageCount: number;
  attachmentCount: number;
}
export interface MailDetail extends MailSummary {
  /** Newest first */
  messages: MailMessage[];
  references: MailReference[];
}

export interface MailListParams {
  view: MailView;
  sort: MailSort;
  range: MailRange;
  from?: string;
  to?: string;
  q?: string;
  page: number;
  pageSize: number;
}
export interface MailListResult {
  items: MailSummary[];
  total: number;
  page: number;
  pageSize: number;
  /** Mails across the whole mailbox (header count) */
  mailboxTotal: number;
}

export const categoryLabel: Record<MailCategory, string> = {
  "ai-picked": "Payment Related",
  "ai-not-picked": "Non Payment Related",
  spam: "Spam",
};
