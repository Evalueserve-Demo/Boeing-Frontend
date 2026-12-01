export type Tone = "primary" | "teal" | "amber" | "red" | "neutral";

export interface MetricHelp {
  title: string;
  meaning: string;
  why: string;
  formula: string;
  source: string;
}

export interface DashboardFilters {
  range: string;
  mailbox: string;
  model: string;
  category: string;
  /** yyyy-mm-dd, only when range is "custom" */
  from?: string;
  to?: string;
}

export interface KpiMetric {
  id: "received" | "paymentRelated" | "draftReady" | "escalations" | "coverage" | "avgTurnaround" | "p95Turnaround";
  label: string;
  value: string;
  description: string;
  context: string;
  contextTone: Tone;
  /** 0–1 progress, only for coverage-style metrics */
  progress?: number;
  help: MetricHelp;
}

export interface HealthMetric {
  id: string;
  label: string;
  value: string;
  description: string;
  tone: Tone;
  help: MetricHelp;
}

export interface EscalationReason {
  label: string;
  count: number;
  share: number;
  tone: Tone;
  help: string;
}
export interface EscalationBreakdown {
  total: number;
  reasons: EscalationReason[];
  insight: string;
}

export interface PaymentOutcome {
  status: "PAID" | "OVERDUE" | "REJECTED" | "NOT_FOUND";
  share: number;
  tone: Tone;
  help: string;
}
export interface PaymentOutcomes {
  total: number;
  outcomes: PaymentOutcome[];
}

export interface QualityMetric {
  id: "accuracy" | "precision" | "recall" | "f1";
  label: string;
  value: number;
  description: string;
  tone: Tone;
  help: MetricHelp;
}
export interface TrendPoint {
  period: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
}
export interface ClassificationQuality {
  sampleSize: number;
  evaluatedOn: string;
  metrics: QualityMetric[];
  trend: TrendPoint[];
  matrix: { labels: string[]; values: number[][] };
}

export interface EvaluationExample {
  id: string;
  actual: string;
  predicted: string;
}
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiMeta {
  updatedAt: string;
}
export type WithMeta<T> = T & ApiMeta;

export interface TicketInsights {
  totals: {
    mails: number;
    payment_related: number;
    picked_up: number;
    guardrail_blocked: number;
    identifier_valid: number;
    multiple_invoices: number;
  };
  identifiers_found: { ids: number; mails: number }[];
  found_in: { location: string; occurrences: number }[];
}
