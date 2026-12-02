import { describe, expect, it } from "vitest";
import { identifierShares, locationShares, percentage, ticketRate } from "@/features/dashboard/ticket-insights";
import { ticketInsights } from "@/mocks/data/dashboard";
import { dashboardService } from "@/services/dashboard.service";
import { defaultFilters } from "@/features/dashboard/filters";

describe("ticket insights", () => {
  it("uses the shared payment-related total and mail denominator for the overview", () => {
    expect(ticketInsights.totals.payment_related).toBe(9);
    expect(ticketRate(ticketInsights, "payment_related")).toBe(75);
  });
  it("calculates picked up divided by mails as a percentage", () => {
    expect(ticketRate(ticketInsights, "picked_up")).toBeCloseTo(58.333333);
    expect(ticketRate({ ...ticketInsights, totals: { ...ticketInsights.totals, picked_up: 3, mails: 10 } }, "picked_up")).toBe(30);
  });
  it("maps totals from the single dashboard API", async () => {
    window.history.replaceState({}, "", "/dashboard");
    const data = await dashboardService.ticketInsights({ filters: defaultFilters });
    expect(data.totals).toEqual({ mails: 5, payment_related: 5, picked_up: 5, guardrail_blocked: 0, identifier_valid: 0, multiple_invoices: 0 });
  });
  it("uses 12 mails as the identifier-count denominator", () => {
    expect(identifierShares(ticketInsights)).toEqual([
      { ids: 0, mails: 3, share: 25 }, { ids: 1, mails: 3, share: 25 }, { ids: 2, mails: 6, share: 50 },
    ]);
  });
  it("uses 13 occurrences for the body and subject distribution", () => {
    const shares = locationShares(ticketInsights);
    expect(shares.find((row) => row.location === "EMAIL_BODY")?.share).toBeCloseTo(69.230769);
    expect(shares.find((row) => row.location === "EMAIL_SUBJECT")?.share).toBeCloseTo(30.769231);
  });
  it("returns zero rather than NaN when the denominator is empty", () => {
    expect(percentage(0, 0)).toBe(0);
  });
});