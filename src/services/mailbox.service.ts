import { apiClient } from "@/lib/api/client";
import type { MailDetail, MailListParams, MailListResult } from "@/types/mailbox";

export const mailboxService = {
  list: async (params: MailListParams, signal?: AbortSignal) =>
    (await apiClient.get<MailListResult>("/mailbox", { params, ...(signal ? { signal } : {}) })).data,
  get: async (id: string, signal?: AbortSignal) =>
    (await apiClient.get<MailDetail>(`/mailbox/${encodeURIComponent(id)}`, signal ? { signal } : {})).data,
};
