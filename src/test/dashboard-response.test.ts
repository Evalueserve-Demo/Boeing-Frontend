import { describe, expect, it } from "vitest";
import latest from "@/mocks/data/dashboard-summary.json";
import summary from "@/mocks/data/dashboard-all.json";
import { mapDashboardResponse } from "@/services/dashboard.api";
import { dashboardService } from "@/services/dashboard.service";
import { defaultFilters } from "@/features/dashboard/filters";
import { identifierShares, locationShares, ticketRate } from "@/features/dashboard/ticket-insights";

describe("dashboard response formats", () => {
  it("maps the flat Latest response with 5 mails and supplied percentiles", () => {
    const data = mapDashboardResponse(latest);
    expect(data.ticketInsights.totals.mails).toBe(5);
    expect(data.overview.items.map((item) => item.value)).toEqual(["5", "5.6s", "25.3s"]);
    expect(ticketRate(data.ticketInsights, "picked_up")).toBe(100);
    expect(identifierShares(data.ticketInsights)[0]?.share).toBe(100);
    expect(locationShares(data.ticketInsights).find((row) => row.location === "ATTACHMENT")?.share).toBeCloseTo(100 / 6);
  });

  it("uses the All aggregate with 9 mails rather than any individual day", () => {
    const data = mapDashboardResponse(summary);
    expect(data.ticketInsights.totals.mails).toBe(9);
    expect(data.overview.items.map((item) => item.value)).toEqual(["9", "5.1s", "8.8s"]);
    expect(ticketRate(data.ticketInsights, "identifier_valid")).toBeCloseTo(400 / 9);
    expect(locationShares(data.ticketInsights).find((row) => row.location === "ATTACHMENT")?.share).toBe(10);
    expect(data.updatedAt).toBe("2026-12-02T13:02:36+00:00");
  });

  it("keeps unavailable processing health metrics missing in both formats", () => {
    for (const response of [latest, summary]) {
      expect(mapDashboardResponse(response).health.items.map((item) => item.value)).toEqual(["—", "—"]);
    }
  });

  it("returns matching fixtures when the mock service changes range", async () => {
    window.history.replaceState({}, "", "/dashboard");
    const latestData = await dashboardService.summary({ filters: defaultFilters });
    const allData = await dashboardService.summary({ filters: { ...defaultFilters, range: "all" } });
    expect(latestData.ticketInsights.totals.mails).toBe(5);
    expect(allData.ticketInsights.totals.mails).toBe(9);
  });
});