import { textToHtml } from "@/lib/sanitize-html";
import type { ApprovalDetail, ApprovalGroup, ApprovalStatus } from "@/types/approvals";

const DRAFT = textToHtml(`Hello Team,
Good day!!
Payment has been issued against Invoice No. 90051, PO #7003325424 was paid on 08/05/2026 via check #6000100554. The check was issued to the remittance address provided below.
Remit To Address: JET MICRO CORP
5730 Bowden Rd Suite 305
Jacksonville FL 32216
United States
Note: Checks typically take 20–25 calendar days to reach the remit address from the date of issue.`);

const THREAD = [
  { from: "Alex.Johnson@gmail.com", time: "9:00 AM", body: "Payment status investigation completed. The invoice matches the approved PO and payment confirmation is available.", attachments: [{ name: "Payment_Status_Report.xlsx", size: "248 KB", kind: "sheet" as const }] },
  { from: "Supplier Help desk", time: "10:00 AM", body: "Finance review confirms that the payment was processed and the transaction reference TRX-20481042 is valid." },
  { from: "Alex.Johnson@gmail.com", time: "11:00 AM", body: "Supplier requested a payment status update for invoice INV-20481. Please confirm whether payment has been processed.", attachments: [{ name: "Supplier_Invoice_Pack.pdf", size: "1.8 MB", kind: "pdf" as const }] },
];
const LOGS = [
  "LOGGED TOOL STEPS S4 hana get invoice id:234343434",
  "LOGGED TOOL STEPS S4 hana payment status : Paid",
  "LOGGED TOOL STEPS S4 hana payment Transaction ID: 9287487687653485",
];
const ATTACHMENTS = [
  { name: "Payment_Status_Report.xlsx", size: "248 KB", kind: "sheet" as const },
  { name: "Supplier_Invoice_Pack.pdf", size: "1.8 MB", kind: "pdf" as const },
];
const SUMMARY =
  "The invoice INV-90051 has been successfully processed in S/4HANA and its payment status is Paid. The payment was completed under transaction/reference ID 9287487687653485.";

type Seed = [
  id: string,
  title: string,
  invoice: string,
  supplier: string,
  status: ApprovalStatus,
  group: ApprovalGroup,
  receivedAt: string,
  timeLabel: string,
  preview: string,
  extra?: Partial<ApprovalDetail>,
];

const people = [
  { name: "Alex Johnson", email: "alex.johnson@boeing.com", initials: "AJ", role: "Supplier Helpdesk" },
  { name: "Maya Chen", email: "maya.chen@boeing.com", initials: "MC", role: "Supplier Helpdesk" },
];

const seeds: Seed[] = [
  ["APR-20481", "Payment Status Request - INV-20481", "INV-20481", "ABC Aero Systems", "pending", "today", "2026-10-01T09:42:00Z", "9:42 AM", "Supplier requested a payment status update for invoice INV-20481 against PO PO-88214."],
  ["APR-20477", "Supplier Payment Follow-up", "INV-20477", "Atlas Fasteners", "pending", "today", "2026-10-01T08:18:00Z", "8:18 AM", "Follow-up requested for invoice INV-20477 after payment confirmation could not be matched to the supplier statement."],
  ["APR-1048", "Invoice mismatch investigation — PO 1048", "INV-2026-1048", "Northwind Logistics", "approved", "today", "2026-10-01T09:48:00Z", "9:48 AM", "Supplier reported a $12,450 invoice discrepancy against PO 1048. Investigation confirmed the corrected amount.", { resolvedBy: "Alex Johnson", resolvedLabel: "9:48 AM", contact: { name: "Northwind Logistics", email: "northwind.logistics@boeing.com", initials: "NL", role: "Supplier" } }],
  ["APR-D1048", "Duplicate invoice investigation — PO 1048", "INV-2026-1048", "AeroParts Global", "rejected", "today", "2026-10-01T09:47:00Z", "9:48 AM", "Duplicate invoice detected against PO 1048. Supplier submitted the same invoice twice.", { amount: "$85,000", owner: "Maya Chen", contact: people[1]!, rejection: { reason: "The invoice is a duplicate of a previously approved and paid invoice. No additional payment action is required.", by: "Alex Johnson", at: "Oct 1, 2026 at 9:48 AM" } }],
  ["APR-1042", "Duplicate payment investigation — INV-1042", "INV-2026-1042", "Contoso Security", "approved", "today", "2026-10-01T11:02:00Z", "11:02 AM", "Duplicate payment was flagged in the payment queue. Investigation confirmed a single settlement.", { resolvedBy: "Priya Nair", resolvedLabel: "11:12 AM" }],
  ["APR-20462", "Invoice Investigation", "INV-20462", "Northwind Logistics", "pending", "yesterday", "2026-09-30T16:36:00Z", "4:36 PM", "Investigation opened for invoice INV-20462 after the invoice amount did not match the approved PO line total."],
  ["APR-20455", "PO Mismatch Investigation", "INV-20455", "Global Composites", "approved", "yesterday", "2026-09-30T11:02:00Z", "11:02 AM", "PO mismatch investigation completed for invoice INV-20455 and the corrected receipt was validated against the supplier pack.", { resolvedBy: "Maya Chen", resolvedLabel: "11:18 AM" }],
  ["APR-R1042", "Missing backup documentation — Invoice 1042", "INV-2026-1042", "Northwind Logistics", "rejected", "today", "2026-10-01T11:01:00Z", "11:02 AM", "Freight invoice lacks signed delivery receipt and customs documentation.", { amount: "$12,450", owner: "Elena Garcia", rejection: { reason: "Signed delivery receipt and customs documentation are missing.", by: "Alex Johnson", at: "Oct 1, 2026 at 11:05 AM" } }],
  ["APR-R1045", "Payment hold — Contoso Security Platform", "INV-2026-1045", "Contoso Security", "rejected", "yesterday", "2026-09-30T16:35:00Z", "4:36 PM", "Payment was held due to mismatched tax ID and billing address.", { amount: "$24,900", owner: "Priya Nair", rejection: { reason: "Tax ID and billing address do not match the vendor master record.", by: "Maya Chen", at: "Sep 30, 2026 at 4:50 PM" } }],
  ["APR-20438", "Receipt Validation Request", "INV-20438", "Skyline Components", "rejected", "last7", "2026-09-29T10:00:00Z", "Sep 29", "Receipt validation request rejected because the invoice receipt date did not align with the approved delivery schedule.", { rejection: { reason: "Invoice receipt date does not align with the approved delivery schedule.", by: "Alex Johnson", at: "Sep 29, 2026 at 10:20 AM" } }],
  ["APR-1038", "Tax exemption review — INV-1038", "INV-2026-1038", "Summit Aerospace", "approved", "last7", "2026-09-29T14:00:00Z", "Sep 29", "Tax exemption certificate was validated and the invoice was cleared for payment.", { resolvedBy: "Elena Garcia", resolvedLabel: "Sep 29, 2:14 PM" }],
  ["APR-20432", "Payment Status Request - INV-20432", "INV-20432", "Meridian Electronics", "pending", "last7", "2026-09-27T09:00:00Z", "Sep 27", "Supplier requested a payment status update for invoice INV-20432 after settlement confirmation was not received."],
  ["APR-20418", "Invoice Investigation", "INV-20418", "Pacific Precision", "approved", "older", "2026-09-22T09:00:00Z", "Sep 22", "Invoice investigation completed for INV-20418 and the payment exception was cleared after receipt validation.", { resolvedBy: "Alex Johnson", resolvedLabel: "Sep 22, 10:05 AM" }],
  ["APR-R1021", "Workforce plan invoice — Data Platform", "INV-2026-1021", "Data Platform", "rejected", "older", "2026-09-22T08:00:00Z", "Sep 22", "Budget allocation and headcount invoice do not align with the approved plan.", { amount: "$18,900", owner: "Daniel Ruiz", rejection: { reason: "Budget allocation does not match the approved headcount plan.", by: "Maya Chen", at: "Sep 22, 2026 at 9:10 AM" } }],
];

export const createApprovalSeed = (): ApprovalDetail[] =>
  seeds.map(([id, title, invoice, supplier, status, group, receivedAt, timeLabel, preview, extra]) => ({
    id,
    title,
    invoice,
    supplier,
    status,
    group,
    receivedAt,
    timeLabel,
    preview,
    contact: people[0]!,
    receivedFull: "Oct 1, 2026 at 9:42 AM",
    paymentTag: status === "pending" ? { label: "Paid", reference: "Reference TRX-20481042 • Expected settlement 12-Oct-2026" } : undefined,
    draftHtml: DRAFT,
    originalDraftHtml: DRAFT,
    attachments: ATTACHMENTS,
    summary: SUMMARY,
    logs: LOGS,
    thread: THREAD.map((message) => ({ ...message, subject: title })),
    completedLabel: status === "pending" ? undefined : "Completed Oct 1, 9:48 AM",
    feedback: null,
    ...extra,
  })) as ApprovalDetail[];
