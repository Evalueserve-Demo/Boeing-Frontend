import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { AxiosError } from "axios";
import * as data from "./data/dashboard";
import summary from "./data/dashboard-summary.json";
import allSummary from "./data/dashboard-all.json";
import { handleApprovals, MockHttpError } from "./approvals-handler";
import { handleMailbox } from "./mailbox-handler";

/**
 * In-process mock backend used when VITE_USE_MOCKS is not "false".
 * Simulate scenarios from the page URL: ?mock=error | empty | slow
 * (or per endpoint: ?mock=error:escalations).
 */
type Handler = (params: Record<string, string>) => unknown;

const UPDATED_AT = "2026-11-27T10:42:00Z";
const withMeta = <T extends object>(v: T) => ({ ...v, updatedAt: UPDATED_AT });

const routes: Record<string, { handler: Handler; empty: () => unknown }> = {
  "/dashboard/overview": { handler: () => withMeta({ items: data.kpis }), empty: () => withMeta({ items: [] }) },
  "/dashboard/health": { handler: () => withMeta({ items: data.health }), empty: () => withMeta({ items: [] }) },
  "/dashboard/escalations": {
    handler: () => withMeta(data.escalations),
    empty: () => withMeta({ total: 0, reasons: [], insight: "" }),
  },
  "/dashboard/payments": { handler: () => withMeta(data.payments), empty: () => withMeta({ total: 0, outcomes: [] }) },
  "/dashboard/summary": {
    handler: (p) => p["range"] === "all" ? allSummary : summary,
    empty: () => ({ ...summary, totals: { mails: 0, payment_related: 0, picked_up: 0, guardrail_blocked: 0, identifier_valid: 0, multiple_invoices: 0 }, identifiers_found: [], found_in: [] }),
  },
  "/dashboard/ticket-insights": {
    handler: () => withMeta(data.ticketInsights),
    empty: () => withMeta({ totals: { mails: 0, payment_related: 0, picked_up: 0, guardrail_blocked: 0, identifier_valid: 0, multiple_invoices: 0 }, identifiers_found: [], found_in: [] }),
  },
  "/dashboard/quality": {
    handler: () => withMeta(data.quality),
    empty: () => withMeta({ ...data.quality, sampleSize: 0, metrics: [], trend: [] }),
  },
  "/dashboard/evaluations": {
    handler: (p) => {
      const pageSize = Number(p["pageSize"] ?? 4);
      const page = Math.max(1, Number(p["page"] ?? 1));
      const items = data.evaluations.slice((page - 1) * pageSize, page * pageSize);
      return withMeta({ items, page, pageSize, total: data.evaluations.length });
    },
    empty: () => withMeta({ items: [], page: 1, pageSize: 4, total: 0 }),
  },
};

const scenarioFor = (url: string): string | null => {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("mock");
  if (!raw) return null;
  const [kind, target] = raw.split(":");
  if (target && !url.includes(target)) return null;
  return kind ?? null;
};

const sleep = (ms: number, signal?: AbortSignal | null) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new AxiosError("canceled", AxiosError.ERR_CANCELED));
    });
  });

export const mockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const url = (config.url ?? "").split("?")[0] ?? "";
  const route = routes[url];
  const scenario = scenarioFor(url);
  // Server render returns immediately; browsers get a realistic delay so skeletons are visible.
  const delay = typeof window === "undefined" ? 0 : scenario === "slow" ? 3000 : 350 + Math.random() * 600;
  await sleep(delay, config.signal as AbortSignal | undefined);

  const respond = (status: number, body: unknown): AxiosResponse => ({
    data: body,
    status,
    statusText: String(status),
    headers: {},
    config,
  });

  const method = (config.method ?? "get").toLowerCase();
  const reqParams = Object.fromEntries(Object.entries(config.params ?? {}).map(([k, v]) => [k, String(v)]));
  if (url.startsWith("/approvals")) {
    if (scenario === "error")
      throw new AxiosError("Server error", "ERR_BAD_RESPONSE", config, null, respond(500, { message: "Mock failure" }));
    try {
      const body: unknown = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
      const out = handleApprovals(method, url, reqParams, body);
      if (out === undefined) throw new MockHttpError(404, "Not found");
      if (scenario === "empty" && method === "get" && url === "/approvals") return respond(200, { items: [], total: 0 });
      return respond(200, structuredClone(out));
    } catch (e) {
      if (e instanceof MockHttpError)
        throw new AxiosError(e.message, "ERR_BAD_REQUEST", config, null, respond(e.status, { message: e.message }));
      throw e;
    }
  }

  if (url.startsWith("/mailbox")) {
    if (scenario === "error")
      throw new AxiosError("Server error", "ERR_BAD_RESPONSE", config, null, respond(500, { message: "Mock failure" }));
    if (scenario === "empty" && url === "/mailbox") return respond(200, { items: [], total: 0, page: 1, pageSize: 8, mailboxTotal: 0 });
    const out = handleMailbox(method, url, reqParams);
    if (out === undefined) throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, null, respond(404, { message: "Mail not found" }));
    return respond(200, structuredClone(out));
  }

  if (!route) throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, null, respond(404, null));
  if (scenario === "error")
    throw new AxiosError("Server error", "ERR_BAD_RESPONSE", config, null, respond(500, { message: "Mock failure" }));
  const params = Object.fromEntries(Object.entries(config.params ?? {}).map(([k, v]) => [k, String(v)]));
  return respond(200, scenario === "empty" ? route.empty() : route.handler(params));
};
