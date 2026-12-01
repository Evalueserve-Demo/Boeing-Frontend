import { describe, expect, it } from "vitest";
import { queryMails } from "@/mocks/mailbox-handler";
import { createMailboxSeed } from "@/mocks/data/mailbox";
import type { MailListParams } from "@/types/mailbox";

const all = createMailboxSeed();
const base: MailListParams = { view: "all", sort: "newest", range: "all", page: 1, pageSize: 100 };

describe("mailbox filtering", () => {
  it("each tab lists only its category", () => {
    const spam = queryMails(all, { ...base, view: "spam" });
    expect(spam.items.length).toBeGreaterThan(0);
    expect(spam.items.every((m) => m.category === "spam")).toBe(true);
  });
  it("1 day range excludes older mail", () => {
    const r = queryMails(all, { ...base, range: "1d" }, "2026-11-27T18:00:00Z");
    expect(r.items.every((m) => Date.parse(m.receivedAt) >= Date.parse("2026-11-26T18:00:00Z"))).toBe(true);
    expect(r.total).toBeLessThan(all.length);
  });
  it("custom range includes both end days", () => {
    const r = queryMails(all, { ...base, range: "custom", from: "2026-11-18", to: "2026-11-21" });
    expect(r.items.map((m) => m.id).sort()).toEqual(["m-112", "m-113"]);
  });
  it("search matches sender, subject or invoice number", () => {
    expect(queryMails(all, { ...base, q: "INV-73005" }).items.map((m) => m.id)).toEqual(["m-100"]);
  });
  it("pages hold 8 mails and oldest-first reverses order", () => {
    const p1 = queryMails(all, { ...base, pageSize: 8 });
    expect(p1.items).toHaveLength(8);
    const oldest = queryMails(all, { ...base, sort: "oldest" });
    expect(oldest.items[0]?.id).toBe("m-117");
  });
});
