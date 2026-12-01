import { z } from "zod";
import { REJECT_REASONS } from "@/types/approvals";

export const MAX_REASON = 500;

export const rejectSchema = z
  .object({
    reason: z.enum(REJECT_REASONS, { error: "Required before rejecting" }),
    custom: z.string().max(MAX_REASON, `Keep it under ${MAX_REASON} characters`),
  })
  .refine((v) => v.reason !== "Other" || v.custom.trim().length > 0, { path: ["custom"], message: "Required before rejecting" });

export type RejectForm = z.input<typeof rejectSchema>;

/** The text sent to the backend and shown in Rejection details. */
export const rejectionText = (v: { reason: string; custom: string }) => (v.reason === "Other" ? v.custom.trim() : v.reason);
