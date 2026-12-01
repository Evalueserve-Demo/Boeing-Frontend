import { beforeEach, describe, expect, it } from "vitest";
import { approvalsService } from "@/services/approvals.service";
import { resetApprovalStore } from "@/mocks/approvals-handler";
import { rejectSchema, rejectionText } from "@/features/approvals/components/rejectSchema";
import { sanitizeDraftHtml } from "@/lib/sanitize-html";

const base = { sort: "newest", range: "all" } as const;

describe("reject form rules", () => {
  it("requires a reason", () => {
    expect(rejectSchema.safeParse({ custom: "" }).success).toBe(false);
  });
  it("requires custom text when reason is Other", () => {
    expect(rejectSchema.safeParse({ reason: "Other", custom: "  " }).success).toBe(false);
    expect(rejectSchema.safeParse({ reason: "Other", custom: "Wrong PO" }).success).toBe(true);
  });
  it("caps custom text at 500 characters", () => {
    expect(rejectSchema.safeParse({ reason: "Other", custom: "x".repeat(501) }).success).toBe(false);
  });
  it("sends the custom text for Other, otherwise the reason", () => {
    expect(rejectionText({ reason: "Other", custom: " Wrong PO " })).toBe("Wrong PO");
    expect(rejectionText({ reason: "Missing tax ID", custom: "" })).toBe("Missing tax ID");
  });
});

describe("approvals workflow (mock API)", () => {
  beforeEach(() => {
    resetApprovalStore();
    window.history.replaceState({}, "", "/approvals/pending");
  });

  it("approving moves a case from Pending to Approved", async () => {
    await approvalsService.approve("APR-20481");
    const pending = await approvalsService.list({ ...base, status: "pending" });
    const approved = await approvalsService.list({ ...base, status: "approved" });
    expect(pending.items.some((i) => i.id === "APR-20481")).toBe(false);
    expect(approved.items.some((i) => i.id === "APR-20481")).toBe(true);
  });

  it("a processed case cannot be approved again", async () => {
    await approvalsService.approve("APR-20481");
    await expect(approvalsService.approve("APR-20481")).rejects.toThrow("already been processed");
  });

  it("approved mail cannot be edited", async () => {
    const approved = await approvalsService.approve("APR-20481");
    await expect(approvalsService.saveDraft("APR-20481", "<p>Changed reply</p>")).rejects.toThrow("Only pending drafts can be edited");
    const result = await approvalsService.get("APR-20481");
    expect(result.status).toBe("approved");
    expect(result.draftHtml).toBe(approved.draftHtml);
  });

  it("rejecting records the reason, and reopening returns it to Pending", async () => {
    const r = await approvalsService.reject("APR-20477", "Missing tax ID");
    expect(r.rejection?.reason).toBe("Missing tax ID");
    const reopened = await approvalsService.reopen("APR-20477");
    expect(reopened.status).toBe("pending");
    expect(reopened.rejection).toBeUndefined();
  });

  it("rejecting without a reason fails", async () => {
    await expect(approvalsService.reject("APR-20477", " ")).rejects.toThrow("reason is required");
  });
});

describe("draft sanitizer", () => {
  it("keeps basic formatting and strips scripts and attributes", () => {
    expect(sanitizeDraftHtml('<b onclick="x()">Hi</b><script>alert(1)</script><a href="#">l</a>')).toBe("<b>Hi</b>l");
  });
});
