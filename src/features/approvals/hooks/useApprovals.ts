import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalsService } from "@/services/approvals.service";
import { queryKeys, STALE } from "@/lib/query/keys";
import type { ApprovalDetail, ApprovalListParams } from "@/types/approvals";

export const useApprovalList = (params: ApprovalListParams) =>
  useQuery({
    queryKey: queryKeys.approvals.list(params),
    queryFn: ({ signal }) => approvalsService.list(params, signal),
    staleTime: STALE.short,
    placeholderData: keepPreviousData,
  });

export const useApprovalCase = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.approvals.detail(id ?? ""),
    queryFn: ({ signal }) => approvalsService.get(id!, signal),
    enabled: !!id,
    staleTime: STALE.short,
  });

/** Status changes move a case between tabs, so every list is invalidated and the detail is replaced. */
function useCaseMutation<V>(fn: (vars: V) => Promise<ApprovalDetail>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.approvals.detail(data.id), data);
      void qc.invalidateQueries({ queryKey: queryKeys.approvals.lists });
    },
  });
}

export const useApprove = () => useCaseMutation((id: string) => approvalsService.approve(id));
export const useReject = () => useCaseMutation(({ id, reason }: { id: string; reason: string }) => approvalsService.reject(id, reason));
export const useReopen = () => useCaseMutation((id: string) => approvalsService.reopen(id));
export const useSaveDraft = () => useCaseMutation(({ id, html }: { id: string; html: string }) => approvalsService.saveDraft(id, html));

/** Thumbs up/down: optimistic, rolled back on failure. */
export function useFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, value }: { id: string; value: "up" | "down" | null }) => approvalsService.feedback(id, value),
    onMutate: async ({ id, value }) => {
      const key = queryKeys.approvals.detail(id);
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<ApprovalDetail>(key);
      if (prev) qc.setQueryData(key, { ...prev, feedback: value });
      return { prev };
    },
    onError: (_e, { id }, ctx) => {
      if (ctx?.prev) qc.setQueryData(queryKeys.approvals.detail(id), ctx.prev);
    },
  });
}
