import { createMailboxSeed, MAILBOX_NOW } from "./data/mailbox";
import type { MailDetail, MailListParams, MailListResult, MailSummary } from "@/types/mailbox";

const store: MailDetail[] = createMailboxSeed();
const DAY = 86_400_000;
const rangeDays = { "1d": 1, "1w": 7, "1m": 30 } as const;

const toSummary = ({ messages: _m, references: _r, ...s }: MailDetail): MailSummary => s;

/** Pure filter used by the mock API: tab, date range, search, sort and paging. */
export function queryMails(all: MailDetail[], p: MailListParams, now = MAILBOX_NOW): MailListResult {
  const nowMs = Date.parse(now);
  const q = p.q?.trim().toLowerCase() ?? "";
  let start = -Infinity;
  let end = Infinity;
  if (p.range === "1d" || p.range === "1w" || p.range === "1m") start = nowMs - rangeDays[p.range] * DAY;
  // "latest" = most recent month of mail until the real API defines it.
  if (p.range === "latest") start = nowMs - rangeDays["1m"] * DAY;
  if (p.range === "custom") {
    if (p.from) start = Date.parse(`${p.from}T00:00:00Z`);
    if (p.to) end = Date.parse(`${p.to}T23:59:59.999Z`);
  }
  const rows = all
    .filter((m) => p.view === "all" || m.category === p.view)
    .filter((m) => { const t = Date.parse(m.receivedAt); return t >= start && t <= end; })
    .filter((m) => !q || [m.sender, m.subject, m.preview, ...m.references.map((r) => r.value)].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => (p.sort === "oldest" ? 1 : -1) * (Date.parse(a.receivedAt) - Date.parse(b.receivedAt)));
  const pages = Math.max(1, Math.ceil(rows.length / p.pageSize));
  const page = Math.min(Math.max(1, p.page), pages);
  return {
    items: rows.slice((page - 1) * p.pageSize, page * p.pageSize).map(toSummary),
    total: rows.length,
    page,
    pageSize: p.pageSize,
    mailboxTotal: all.length,
  };
}

export function handleMailbox(method: string, url: string, params: Record<string, string>): unknown | undefined {
  if (method !== "get") return undefined;
  if (url === "/mailbox") {
    const range = params["range"];
    return queryMails(store, {
      view: (params["view"] ?? "all") as MailListParams["view"],
      sort: params["sort"] === "oldest" ? "oldest" : "newest",
      range: range === "latest" || range === "all" || range === "1d" || range === "1w" || range === "custom" ? range : "latest",
      ...(params["from"] ? { from: params["from"] } : {}),
      ...(params["to"] ? { to: params["to"] } : {}),
      ...(params["q"] ? { q: params["q"] } : {}),
      page: Number(params["page"] ?? 1) || 1,
      pageSize: Number(params["pageSize"] ?? 8) || 8,
    });
  }
  const m = /^\/mailbox\/([^/]+)$/.exec(url);
  if (m?.[1]) return store.find((x) => x.id === decodeURIComponent(m[1]!));
  return undefined;
}
