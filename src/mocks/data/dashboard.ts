import type {
  ClassificationQuality,
  EscalationBreakdown,
  EvaluationExample,
  HealthMetric,
  KpiMetric,
  PaymentOutcomes,
  TicketInsights,
} from "@/types/dashboard";

export const kpis: KpiMetric[] = [
  {
    id: "received",
    label: "Emails Received",
    value: "1,248",
    description: "All emails arriving in the selected mailbox.",
    context: "48 emails awaiting processing",
    contextTone: "primary",
    help: {
      title: "Emails Received",
      meaning: "Count of emails received during the selected period.",
      why: "Sets the volume baseline for every other automation metric.",
      formula: "COUNT(emails WHERE received_at IN period)",
      source: "inbound_emails",
    },
  },
  {
    id: "draftReady",
    label: "AI Draft-Ready",
    value: "936",
    description: "AI-written replies awaiting human review.",
    context: "Not sent automatically",
    contextTone: "teal",
    help: {
      title: "AI Draft-Ready",
      meaning: "Replies have been drafted but must be reviewed by a person before sending.",
      why: "Shows how much work AI prepares for reviewers.",
      formula: "COUNT(cases WHERE status = 'draft_ready')",
      source: "case_status",
    },
  },
  {
    id: "escalations",
    label: "Human Escalations",
    value: "234",
    description: "Cases that need a person’s attention.",
    context: "Human judgment required",
    contextTone: "amber",
    help: {
      title: "Human Escalations",
      meaning: "Cases routed to a person instead of reaching a draft-ready outcome.",
      why: "High escalations point to gaps in rules or data.",
      formula: "COUNT(cases WHERE status = 'escalated')",
      source: "case_status",
    },
  },
  {
    id: "coverage",
    label: "AI Coverage",
    value: "80.0%",
    description: "Share of completed outcomes ready for review.",
    context: "936 of 1,170 completed outcomes",
    contextTone: "primary",
    progress: 0.8,
    help: {
      title: "AI Coverage",
      meaning: "Eligible cases handled without escalation.",
      why: "Measures automation outcomes, not classification accuracy.",
      formula: "Draft Ready / (Draft Ready + Escalated) × 100",
      source: "case_status",
    },
  },
  {
    id: "avgTurnaround",
    label: "Average Turnaround",
    value: "2m 18s",
    description: "Typical time from receipt to an outcome.",
    context: "Across processed emails",
    contextTone: "teal",
    help: {
      title: "Average Turnaround",
      meaning: "Average elapsed time from receipt to a draft-ready or escalation outcome.",
      why: "Shows how quickly customers can get a reviewed reply.",
      formula: "AVG(outcome_at − received_at)",
      source: "case_events",
    },
  },
  {
    id: "p95Turnaround",
    label: "P95 Turnaround",
    value: "5m 42s",
    description: "95% of emails reach an outcome this fast.",
    context: "Helps reveal slower cases",
    contextTone: "neutral",
    help: {
      title: "P95 Turnaround",
      meaning: "95 out of 100 processed emails reach an outcome within 5m 42s.",
      why: "Averages hide slow outliers; P95 exposes them.",
      formula: "PERCENTILE_CONT(0.95) of (outcome_at − received_at)",
      source: "case_events",
    },
  },
];

const h = (title: string, meaning: string, formula: string, source: string, why: string) => ({
  title,
  meaning,
  formula,
  source,
  why,
});
export const health: HealthMetric[] = [
  { id: "processed", label: "Emails Processed", value: "1,200", description: "Emails handled by the pipeline.", tone: "primary", help: h("Emails Processed", "Emails the pipeline finished, with or without an error.", "COUNT(pipeline_runs)", "pipeline_runs", "Throughput of the pipeline.") },
  { id: "success", label: "Success Rate", value: "98%", description: "Technical completion rate.", tone: "teal", help: h("Success Rate", "Share of runs that completed without a technical error.", "Successful runs / All runs × 100", "pipeline_runs", "Reliability, not correctness of AI decisions.") },
  { id: "failure", label: "Failure Rate", value: "2%", description: "Processing errors, not bad labels.", tone: "red", help: h("Failure Rate", "Share of runs that ended with a processing error.", "Failed runs / All runs × 100", "pipeline_runs", "Spikes usually mean an outage or bad input.") },
  { id: "tokens", label: "Token Consumption", value: "2.4M", description: "Total model usage in this period.", tone: "primary", help: h("Token Consumption", "Total input and output tokens used by the model.", "SUM(input_tokens + output_tokens)", "model_usage", "Drives model cost.") },
  { id: "avgTokens", label: "Avg Tokens/Email", value: "2,000", description: "Average usage per processed email.", tone: "neutral", help: h("Avg Tokens/Email", "Average tokens used to process one email.", "Token consumption / Emails processed", "model_usage", "Rising values mean longer prompts or threads.") },
];

export const escalations: EscalationBreakdown = {
  total: 234,
  insight: "46% of escalations are non-payment requests.",
  reasons: [
    { label: "Not Payment Request", count: 108, share: 46.2, tone: "amber", help: "Email was not about a payment, so it was routed to a person." },
    { label: "Missing Supplier Details", count: 62, share: 26.5, tone: "primary", help: "Supplier could not be identified from the email." },
    { label: "Ambiguous Payment Match", count: 44, share: 18.8, tone: "primary", help: "More than one payment matched the request." },
    { label: "Policy Exception", count: 20, share: 8.5, tone: "amber", help: "A business rule requires human approval." },
  ],
};

export const payments: PaymentOutcomes = {
  total: 1000,
  outcomes: [
    { status: "PAID", share: 52, tone: "teal", help: "Payment was found and completed." },
    { status: "OVERDUE", share: 23, tone: "amber", help: "Payment was found but is past its due date." },
    { status: "REJECTED", share: 10, tone: "red", help: "Payment was found and rejected." },
    { status: "NOT_FOUND", share: 15, tone: "primary", help: "No matching payment was found." },
  ],
};

export const ticketInsights: TicketInsights = {
  totals: { mails: 12, payment_related: 9, picked_up: 7, guardrail_blocked: 0, identifier_valid: 6, multiple_invoices: 1 },
  identifiers_found: [{ ids: 0, mails: 3 }, { ids: 1, mails: 3 }, { ids: 2, mails: 6 }],
  found_in: [{ location: "EMAIL_BODY", occurrences: 9 }, { location: "EMAIL_SUBJECT", occurrences: 4 }],
};

const q = (title: string, meaning: string, formula: string) => ({
  title,
  meaning,
  formula,
  source: "human_labeled_evaluations",
  why: "Measures whether AI picked the right category, separate from pipeline success.",
});
export const quality: ClassificationQuality = {
  sampleSize: 1000,
  evaluatedOn: "Nov 25, 2026",
  metrics: [
    { id: "accuracy", label: "Accuracy", value: 92.4, description: "Overall correct predictions", tone: "primary", help: q("Accuracy", "Share of all predictions that matched the human label.", "Correct / Total × 100") },
    { id: "precision", label: "Precision", value: 93.1, description: "Macro-average · 3 classes", tone: "teal", help: q("Precision", "When AI predicts a class, how often it is right.", "Mean over classes of TP / (TP + FP)") },
    { id: "recall", label: "Recall", value: 91.8, description: "Macro-average · 3 classes", tone: "amber", help: q("Recall", "Of all true cases of a class, how many AI found.", "Mean over classes of TP / (TP + FN)") },
    { id: "f1", label: "F1 Score", value: 92.4, description: "Macro-average · 3 classes", tone: "neutral", help: q("F1 Score", "Balance of precision and recall.", "2 × P × R / (P + R)") },
  ],
  trend: [
    { period: "Nov 4", accuracy: 89.6, precision: 90.2, recall: 88.8, f1: 89.4 },
    { period: "Nov 11", accuracy: 90.8, precision: 91.6, recall: 90.0, f1: 90.6 },
    { period: "Nov 18", accuracy: 91.7, precision: 92.5, recall: 91.1, f1: 91.6 },
    { period: "Nov 25", accuracy: 92.4, precision: 93.1, recall: 91.8, f1: 92.4 },
  ],
  matrix: {
    labels: ["Payment Status", "Purchase Order", "Other"],
    values: [
      [437, 4, 10],
      [4, 212, 13],
      [41, 4, 275],
    ],
  },
};

const labels = ["Payment Status", "Purchase Order", "Other"] as const;
export const evaluations: EvaluationExample[] = Array.from({ length: 23 }, (_, i) => {
  const actual = labels[(i * 7) % 3]!;
  const predicted = i % 3 === 1 ? labels[(i + 1) % 3]! : actual;
  return { id: `Example ${String(i + 1).padStart(3, "0")}`, actual, predicted };
});
