import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { mailboxService } from "@/services/mailbox.service";
import { queryKeys, STALE } from "@/lib/query/keys";
import type { MailListParams } from "@/types/mailbox";

export const useMailList = (params: MailListParams) =>
  useQuery({
    queryKey: queryKeys.mailbox.list(params),
    queryFn: ({ signal }) => mailboxService.list(params, signal),
    staleTime: STALE.short,
    placeholderData: keepPreviousData,
  });

export const useMail = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.mailbox.detail(id ?? ""),
    queryFn: ({ signal }) => mailboxService.get(id!, signal),
    enabled: !!id,
    staleTime: STALE.reference,
  });
