import type { TicketInsights } from "@/types/dashboard";

export const percentage = (count: number, total: number) => total > 0 ? count / total * 100 : 0;

export function ticketRate(data: TicketInsights, key: keyof TicketInsights["totals"]) {
  return percentage(data.totals[key], data.totals.mails);
}

export function identifierShares(data: TicketInsights) {
  return data.identifiers_found.map((row) => ({ ...row, share: percentage(row.mails, data.totals.mails) }));
}

export function locationShares(data: TicketInsights) {
  const total = data.found_in.reduce((sum, row) => sum + row.occurrences, 0);
  return data.found_in.map((row) => ({ ...row, share: percentage(row.occurrences, total) }));
}