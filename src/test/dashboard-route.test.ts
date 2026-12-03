import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  configured: vi.fn(),
  request: vi.fn(),
  handler: undefined as ((args: { request: Request }) => Promise<Response>) | undefined,
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { server: { handlers: { GET: (args: { request: Request }) => Promise<Response> } } }) => {
    mocks.handler = options.server.handlers.GET;
    return options;
  },
}));

vi.mock("@/lib/aws/sigv4.server", () => ({
  backendConfigured: mocks.configured,
  backendRequest: mocks.request,
  BackendError: class extends Error {},
}));

import "@/routes/api/dashboard.summary";

async function get(range: string) {
  if (!mocks.handler) throw new Error("Dashboard GET handler not registered");
  return mocks.handler({ request: new Request(`http://localhost/api/dashboard/summary?range=${range}`) });
}

describe("dashboard AWS endpoint selection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.configured.mockReturnValue(true);
    mocks.request.mockResolvedValue({ totals: { mails: 42 } });
  });

  it("Latest calls /metrics/latest and returns backend JSON", async () => {
    const response = await get("latest");
    expect(mocks.request).toHaveBeenCalledExactlyOnceWith("/metrics/latest");
    expect(await response.json()).toEqual({ totals: { mails: 42 } });
    expect(response.headers.get("X-Data-Source")).toBe("backend");
  });

  it("All calls /metrics/summary rather than returning sample data", async () => {
    const response = await get("all");
    expect(mocks.request).toHaveBeenCalledExactlyOnceWith("/metrics/summary");
    expect(await response.json()).toEqual({ totals: { mails: 42 } });
    expect(response.headers.get("X-Data-Source")).toBe("backend");
  });

  it("unknown ranges cannot select an arbitrary backend path", async () => {
    await get("/private");
    expect(mocks.request).toHaveBeenCalledExactlyOnceWith("/metrics/latest");
  });

  it.each(["latest", "all"])("keeps range-specific sample fallback for %s when unconfigured", async (range) => {
    mocks.configured.mockReturnValue(false);
    const response = await get(range);
    expect(mocks.request).not.toHaveBeenCalled();
    expect(response.headers.get("X-Data-Source")).toBe("sample");
    const body = await response.json();
    if (range === "all") {
      expect(body.all.totals.mails).toBe(9);
      expect(body.days).toHaveLength(2);
    } else {
      expect(body.totals.mails).toBe(5);
      expect(body.date).toBe("2026-12-02");
    }
  });
});