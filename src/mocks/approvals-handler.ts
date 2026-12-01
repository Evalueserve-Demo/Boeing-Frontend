import { createApprovalSeed } from "./data/approvals";
import { sanitizeDraftHtml } from "@/lib/sanitize-html";
import type { ApprovalDetail, ApprovalSummary } from "@/types/approvals";

/** In-memory store so approve/reject/reopen persist for the session (resets on reload). */
let store: ApprovalDetail[] = createApprovalSeed();
export const resetApprovalStore = () => {
  store = createApprovalSeed();
};

export class MockHttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const toSummary = ({ id, title, invoice, supplier, amount, owner, status, group, receivedAt, timeLabel, preview, resolvedBy, resolvedLabel }: ApprovalDetail): ApprovalSummary => ({
  id, title, invoice, supplier, status, group, receivedAt, timeLabel, preview,
  ...(amount ? { amount } : {}), ...(owner ? { owner } : {}),
  ...(resolvedBy ? { resolvedBy } : {}), ...(resolvedLabel ? { resolvedLabel } : {}),
});

const find = (id: string) => {
  const c = store.find((x) => x.id === id);
  if (!c) throw new MockHttpError(404, "Case not found");
  return c;
};
type Patch = { [K in keyof ApprovalDetail]?: ApprovalDetail[K] | undefined };
const update = (id: string, patch: Patch) => {
  const c = find(id) as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete c[k];
    else c[k] = v;
  }
  return c as unknown as ApprovalDetail;
};

const NOW_LABEL = "Just now";

export function handleApprovals(method: string, url: string, params: Record<string, string>, body: unknown): unknown | undefined {
  if (method === "get" && url === "/approvals") {
    const { status = "all", sort = "newest", range = "all" } = params;
    let items = store.filter((c) => status === "all" || c.status === status);
    if (range === "today") items = items.filter((c) => c.group === "today");
    if (range === "7d") items = items.filter((c) => c.group !== "older");
    items = [...items].sort((a, b) => (sort === "oldest" ? 1 : -1) * a.receivedAt.localeCompare(b.receivedAt));
    return { items: items.map(toSummary), total: items.length };
  }
  const m = url.match(/^\/approvals\/([^/]+)(?:\/([a-z]+))?$/);
  if (!m) return undefined;
  const [, id = "", action] = m;
  const b = (body ?? {}) as Record<string, unknown>;

  if (method === "get" && !action) return find(id);
  if (method === "post" && action === "approve") {
    if (find(id).status !== "pending") throw new MockHttpError(409, "This request has already been processed");
    return update(id, { status: "approved", resolvedBy: "Alex Johnson", resolvedLabel: NOW_LABEL, completedLabel: "Completed just now", paymentTag: undefined });
  }
  if (method === "post" && action === "reject") {
    if (find(id).status !== "pending") throw new MockHttpError(409, "This request has already been processed");
    const reason = typeof b["reason"] === "string" ? b["reason"].trim() : "";
    if (!reason) throw new MockHttpError(422, "A rejection reason is required");
    return update(id, { status: "rejected", rejection: { reason, by: "Alex Johnson", at: NOW_LABEL }, completedLabel: "Completed just now", paymentTag: undefined });
  }
  if (method === "post" && action === "reopen") {
    return update(id, { status: "pending", rejection: undefined, completedLabel: undefined, resolvedBy: undefined, resolvedLabel: undefined });
  }
  if (method === "patch" && action === "draft") {
    if (find(id).status !== "pending") throw new MockHttpError(409, "Only pending drafts can be edited");
    const html = typeof b["html"] === "string" ? b["html"] : "";
    return update(id, { draftHtml: sanitizeDraftHtml(html) });
  }
  if (method === "post" && action === "feedback") {
    const v = b["value"];
    return update(id, { feedback: v === "up" || v === "down" ? v : null });
  }
  return undefined;
}
