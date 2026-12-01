import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { EmptyState, ErrorState } from "./StateCard";

interface Props<T> {
  query: UseQueryResult<T>;
  what: string;
  skeleton: ReactNode;
  isEmpty: (data: T) => boolean;
  empty: { title: string; message: string; hint: string };
  children: (data: T) => ReactNode;
}

/** Loading → skeleton, error → retry card, empty → empty card, otherwise children. */
export default function QueryState<T>({ query, what, skeleton, isEmpty, empty, children }: Props<T>) {
  if (query.isPending) return <>{skeleton}</>;
  if (query.isError) return <ErrorState what={what} onRetry={() => void query.refetch()} />;
  if (isEmpty(query.data)) return <EmptyState {...empty} />;
  return <>{children(query.data)}</>;
}
