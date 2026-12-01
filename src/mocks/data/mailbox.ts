import type { MailCategory, MailDetail, MailMessage, MailReference } from "@/types/mailbox";

/** Fixed "now" for the sample mailbox so date ranges are deterministic. */
export const MAILBOX_NOW = "2026-11-27T18:00:00Z";

const TO = "Boeing ISC <supplier.support@boeing.com>";
const msg = (id: string, from: string, email: string, dateLabel: string, body: string[], extra: Partial<MailMessage> = {}): MailMessage => ({
  id, from, email, to: TO, dateLabel, body, preview: body[1] ?? body[0] ?? "", attachments: [], ...extra,
});
const ref = (type: MailReference["type"], value: string, validation: MailReference["validation"]): MailReference => ({ type, value, source: "EMAIL_BODY", validation });

interface Seed {
  id: string; sender: string; email: string; subject: string; preview: string; at: string; time: string;
  category: MailCategory; confidence: number; body?: string[]; refs?: MailReference[];
}
const seeds: Seed[] = [
  { id: "m-101", sender: "Vivek Kushwaha", email: "vivek.kushwaha@supplier.com", subject: "Please check the pending payment", preview: "Could you check the pending payment for this invoice?", at: "2026-11-27T12:57:00Z", time: "12:57 PM", category: "ai-picked", confidence: 98, refs: [ref("INVOICE", "INV-72911", "VALID")] },
  { id: "m-102", sender: "Atlas Fasteners", email: "ar@atlasfasteners.com", subject: "Supplier payment follow-up", preview: "Please confirm the payment status of INV-20477.", at: "2026-11-27T11:42:00Z", time: "11:42 AM", category: "ai-picked", confidence: 96, refs: [ref("INVOICE", "INV-20477", "VALID")] },
  { id: "m-103", sender: "Northwind Logistics", email: "vendors@northwind.com", subject: "Updated supplier registration certificate", preview: "Please replace the tax registration details recorded.", at: "2026-11-27T11:18:00Z", time: "11:18 AM", category: "ai-not-picked", confidence: 91 },
  { id: "m-104", sender: "Global Composites", email: "billing@globalcomposites.com", subject: "Status of two outstanding invoices", preview: "Please confirm when the invoices will be settled.", at: "2026-11-27T10:32:00Z", time: "10:32 AM", category: "ai-picked", confidence: 97, refs: [ref("INVOICE", "INV-55120", "VALID"), ref("INVOICE", "INV-55121", "PENDING")] },
  { id: "m-105", sender: "Meridian Electronics", email: "finance@meridian-e.com", subject: "Portal shows paid, but funds not received", preview: "Invoice INV-620448 is marked paid in your portal.", at: "2026-11-27T10:08:00Z", time: "10:08 AM", category: "ai-picked", confidence: 95, refs: [ref("INVOICE", "INV-620448", "VALID")] },
  { id: "m-106", sender: "Supplier Offers", email: "noreply@supplier-offers.biz", subject: "Exclusive offer: verify your bank account", preview: "Action required to unlock your payment today.", at: "2026-11-27T09:46:00Z", time: "9:46 AM", category: "spam", confidence: 99 },
  { id: "m-107", sender: "Pacific Precision", email: "ar@pacificprecision.com", subject: "Payment status request – INV-20418", preview: "Could you share the remittance details for our records?", at: "2026-11-27T09:21:00Z", time: "9:21 AM", category: "ai-picked", confidence: 96, refs: [ref("INVOICE", "INV-20418", "VALID")] },
  { id: "m-108", sender: "Summit Alloys", email: "accounts@summitalloys.com", subject: "Remittance advice missing", preview: "We received a payment without remittance advice.", at: "2026-11-26T16:05:00Z", time: "Yesterday", category: "ai-picked", confidence: 94, refs: [ref("PO", "4500711842", "PENDING")] },
  { id: "m-109", sender: "Keystone Plastics", email: "hello@keystoneplastics.com", subject: "New bank details for future payments", preview: "Please update our bank account on file.", at: "2026-11-26T09:40:00Z", time: "Yesterday", category: "ai-not-picked", confidence: 88 },
  { id: "m-110", sender: "Orion Machining", email: "billing@orionmachining.com", subject: "Short payment on INV-88310", preview: "The amount received is lower than invoiced.", at: "2026-11-24T14:12:00Z", time: "Nov 24", category: "ai-picked", confidence: 93, refs: [ref("INVOICE", "INV-88310", "VALID")] },
  { id: "m-111", sender: "Prize Desk", email: "win@prize-desk.net", subject: "You have been selected for a supplier reward", preview: "Click to claim your reward before Friday.", at: "2026-11-23T08:00:00Z", time: "Nov 23", category: "spam", confidence: 99 },
  { id: "m-112", sender: "Harbor Coatings", email: "ar@harborcoatings.com", subject: "Duplicate invoice query", preview: "We may have submitted INV-41002 twice.", at: "2026-11-21T11:30:00Z", time: "Nov 21", category: "ai-picked", confidence: 92, refs: [ref("INVOICE", "INV-41002", "PENDING")] },
  { id: "m-113", sender: "Cascade Wiring", email: "office@cascadewiring.com", subject: "Holiday office closure notice", preview: "Our office will be closed from Dec 24 to Jan 2.", at: "2026-11-18T10:00:00Z", time: "Nov 18", category: "ai-not-picked", confidence: 90 },
  { id: "m-114", sender: "Titan Gears", email: "finance@titangears.com", subject: "Payment due date clarification", preview: "Which payment terms apply to PO 4500698812?", at: "2026-11-12T13:45:00Z", time: "Nov 12", category: "ai-picked", confidence: 95, refs: [ref("PO", "4500698812", "VALID")] },
  { id: "m-115", sender: "Lumen Optics", email: "ar@lumenoptics.com", subject: "Invoice rejected in portal", preview: "Our invoice INV-30981 was rejected without a reason.", at: "2026-11-02T09:10:00Z", time: "Nov 2", category: "ai-picked", confidence: 91, refs: [ref("INVOICE", "INV-30981", "INVALID")] },
  { id: "m-116", sender: "Granite Supply", email: "billing@granitesupply.com", subject: "Annual statement of account", preview: "Please find our statement for the year attached.", at: "2026-10-15T15:20:00Z", time: "Oct 15", category: "ai-not-picked", confidence: 87 },
  { id: "m-117", sender: "Crypto Payouts", email: "support@crypto-payouts.io", subject: "Receive supplier payments in crypto", preview: "Switch today and get paid instantly.", at: "2026-10-02T07:30:00Z", time: "Oct 2", category: "spam", confidence: 98 },
];

const featured: MailDetail = {
  id: "m-100",
  sender: "Vivek Kushwaha",
  subject: "Still waiting for the amount",
  preview: "References: INV-73005 and INV-73006.",
  timeLabel: "12:57 PM",
  receivedAt: "2026-11-27T12:57:30Z",
  category: "ai-picked",
  confidence: 98,
  messageCount: 3,
  attachmentCount: 3,
  messages: [
    msg("m-100-3", "Vivek Kushwaha", "vivek.kushwaha@supplier.com", "Mon 11/16/2026 · 12:57 PM", [
      "Hello Team,",
      "We are still waiting for the amount discussed earlier. I cannot locate the invoice number or purchase order reference. Please investigate.",
      "Update: I have now located the references for your review: invoice INV-73005 against PO 4500730005, and invoice INV-73006 against PO 4500730006.",
      "Please confirm the current payment status for both invoices and share the expected settlement date. If payment has already been released, please send the remittance details so we can reconcile our records.",
      "Thanks & Regards,\nAkash",
    ], {
      sensitivity: "General",
      attachments: [
        { name: "INV-73005.pdf", kind: "PDF", size: "248 KB" },
        { name: "INV-73006.pdf", kind: "PDF", size: "264 KB" },
        { name: "Payment-summary.xlsx", kind: "XLS", size: "812 KB" },
      ],
    }),
    msg("m-100-2", "Boeing ISC", "supplier.support@boeing.com", "Nov 13 · 9:15 AM", ["Hello Vivek,", "Please share the invoice and purchase order references.", "Regards,\nBoeing Supplier Helpdesk"], { to: "Vivek Kushwaha <vivek.kushwaha@supplier.com>" }),
    msg("m-100-1", "Vivek Kushwaha", "vivek.kushwaha@supplier.com", "Nov 12 · 10:20 AM", ["Hello Team,", "Following up on the outstanding invoice payments.", "Thanks,\nAkash"]),
  ],
  references: [ref("INVOICE", "INV-73005", "VALID"), ref("PO", "4500730005", "PENDING"), ref("INVOICE", "INV-73006", "VALID"), ref("PO", "4500730006", "PENDING")],
};

export const createMailboxSeed = (): MailDetail[] => [
  structuredClone(featured),
  ...seeds.map((s): MailDetail => ({
    id: s.id, sender: s.sender, subject: s.subject, preview: s.preview, timeLabel: s.time, receivedAt: s.at,
    category: s.category, confidence: s.confidence, messageCount: 1, attachmentCount: 0,
    messages: [msg(`${s.id}-1`, s.sender, s.email, `${new Date(s.at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })} · ${s.time.includes(":") ? s.time : "9:00 AM"}`, s.body ?? ["Hello Team,", s.preview, `Regards,\n${s.sender}`], s.category === "spam" ? { sensitivity: "Flagged as spam" } : {})],
    references: s.refs ?? [],
  })),
];
