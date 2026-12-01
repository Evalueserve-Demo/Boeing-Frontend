import { describe, expect, it } from "vitest";
import { parseFilters, defaultFilters } from "@/features/dashboard/filters";
import { dashboardService } from "@/services/dashboard.service";
import { ApiError } from "@/lib/api/errors";

const setMock = (v: string | null) =>
  window.history.replaceState({}, "", v ? `/dashboard?mock=${v}` : "/dashboard");

describe("dashboard filters", () => {
  it("defaults to latest, including links using paused date ranges", () => {
    expect(parseFilters({}).range).toBe("latest");
    expect(parseFilters({ range: "1h" }).range).toBe("latest");
  });

  it("accepts all without retaining custom dates", () => {
    expect(parseFilters({ range: "all", from: "2026-11-01", to: "2026-11-18" })).toEqual({ ...defaultFilters, range: "all" });
  });

  it("keeps known values and falls back for unknown ones", () => {
    expect(parseFilters({ mailbox: "ap", model: "bogus" })).toEqual({ ...defaultFilters, mailbox: "ap" });
  });
});

describe("dashboard service (mock API)", () => {
  it("returns six automation KPIs", async () => {
    setMock(null);
    const d = await dashboardService.overview({ filters: defaultFilters });
    expect(d.items).toHaveLength(6);
    expect(d.updatedAt).toBeTruthy();
  });

  it("paginates evaluation examples", async () => {
    setMock(null);
    const d = await dashboardService.evaluations({ filters: defaultFilters, page: 6, pageSize: 4 });
    expect(d.total).toBe(23);
    expect(d.items).toHaveLength(3);
  });

  it("surfaces a typed error for failures", async () => {
    setMock("error:payments");
    await expect(dashboardService.payments({ filters: defaultFilters })).rejects.toBeInstanceOf(ApiError);
    await expect(dashboardService.health({ filters: defaultFilters })).resolves.toBeTruthy();
  });

  it("returns empty payloads for the empty scenario", async () => {
    setMock("empty");
    const d = await dashboardService.escalations({ filters: defaultFilters });
    expect(d.reasons).toHaveLength(0);
  });
});
