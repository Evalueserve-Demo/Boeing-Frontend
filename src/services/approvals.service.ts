import { apiClient } from "@/lib/api/client";
import type { ApprovalDetail, ApprovalListParams, ApprovalSummary } from "@/types/approvals";

export const approvalsService = {
  list: async (params: ApprovalListParams, signal?: AbortSignal) =>
    (await apiClient.get<{ items: ApprovalSummary[]; total: number }>("/approvals", { params, ...(signal ? { signal } : {}) })).data,
  get: async (id: string, signal?: AbortSignal) =>
    (await apiClient.get<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}`, signal ? { signal } : {})).data,
  approve: async (id: string) => (await apiClient.post<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}/approve`)).data,
  reject: async (id: string, reason: string) =>
    (await apiClient.post<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}/reject`, { reason })).data,
  reopen: async (id: string) => (await apiClient.post<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}/reopen`)).data,
  saveDraft: async (id: string, html: string) =>
    (await apiClient.patch<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}/draft`, { html })).data,
  feedback: async (id: string, value: "up" | "down" | null) =>
    (await apiClient.post<ApprovalDetail>(`/approvals/${encodeURIComponent(id)}/feedback`, { value })).data,
};
