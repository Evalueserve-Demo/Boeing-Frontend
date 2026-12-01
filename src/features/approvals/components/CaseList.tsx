import { ArrowDownWideNarrow, CalendarDays, ChevronDown, MoreHorizontal, RefreshCw } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState, ErrorState } from "@/components/common/StateCard";
import { Skeleton } from "@/components/ui/skeleton";
import CaseListItem from "./CaseListItem";
import { groupLabels, groupOrder, viewConfig, type ApprovalView } from "../config";
import type { ApprovalRange, ApprovalSort, ApprovalSummary } from "@/types/approvals";
import type { UseQueryResult } from "@tanstack/react-query";

interface Props {
  view: ApprovalView;
  query: UseQueryResult<{ items: ApprovalSummary[]; total: number }>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  sort: ApprovalSort;
  range: ApprovalRange;
  onSortChange: (s: ApprovalSort) => void;
  onRangeChange: (r: ApprovalRange) => void;
}

const rangeLabels: Record<ApprovalRange, string> = { all: "Date range", today: "Today", "7d": "Last 7 days" };
const chip =
  "inline-flex h-8 items-center gap-2 rounded-md border border-color-border bg-color-surface px-2.5 text-xs text-color-secondary transition-colors hover:bg-color-background outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary";

export function ApprovalListSkeleton() {
  return (
    <ul role="status" aria-label="Loading requests">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="flex flex-col gap-2 border-b border-color-border px-3 py-3">
          <div className="flex justify-between"><Skeleton className="h-4 w-3/5 bg-color-border/70" /><Skeleton className="h-3 w-10 bg-color-border/70" /></div>
          <div className="flex justify-between"><Skeleton className="h-3 w-2/5 bg-color-border/70" /><Skeleton className="h-5 w-16 rounded-full bg-color-border/70" /></div>
          <Skeleton className="h-3 w-full bg-color-border/70" />
        </li>
      ))}
    </ul>
  );
}

export default function CaseList({ view, query, selectedId, onSelect, sort, range, onSortChange, onRangeChange }: Props) {
  const cfg = viewConfig[view];
  const items = query.data?.items ?? [];
  const grouped = groupOrder.map((g) => ({ g, items: items.filter((i) => i.group === g) })).filter((x) => x.items.length);

  return (
    <section aria-label={cfg.title} className="flex h-full min-h-0 flex-col bg-color-surface">
      <div className="flex flex-col gap-3 px-3.5 pt-4 pb-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <h1 className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-lg font-semibold text-color-text">{cfg.title}</span>
            <span className="shrink-0 text-xs text-color-secondary">{query.data ? `${query.data.total} items` : ""}</span>
          </h1>
          <div className="flex items-center gap-1 text-color-secondary">
            <button type="button" aria-label="Refresh list" onClick={() => void query.refetch()} className="rounded-md p-1.5 hover:text-color-text outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
              <RefreshCw className={`h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`} />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="More list options" className="rounded-md p-1.5 hover:text-color-text outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
                <MoreHorizontal className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => { onRangeChange("all"); onSortChange("newest"); }}>Reset filters</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className={chip}>
              <CalendarDays className="h-3.5 w-3.5" /> {rangeLabels[range]} <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup value={range} onValueChange={(v) => onRangeChange(v as ApprovalRange)}>
                <DropdownMenuRadioItem value="all">All dates</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="today">Today</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="7d">Last 7 days</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger className={chip}>
              <ArrowDownWideNarrow className="h-3.5 w-3.5" /> {cfg.sortLabel}: {sort === "newest" ? "Newest" : "Oldest"} <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup value={sort} onValueChange={(v) => onSortChange(v as ApprovalSort)}>
                <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto transition-opacity ${query.isPlaceholderData ? "opacity-60" : ""}`}>
        {query.isPending ? (
          <ApprovalListSkeleton />
        ) : query.isError ? (
          <div className="p-3"><ErrorState what="requests" onRetry={() => void query.refetch()} /></div>
        ) : items.length === 0 ? (
          <div className="p-3">
            <EmptyState title="Nothing here" message={view === "pending" ? "No requests awaiting approval" : "No requests match these filters"} hint="Try a different date range." />
          </div>
        ) : (
          grouped.map(({ g, items: groupItems }) => (
            <div key={g}>
              <p className="bg-color-background px-3.5 py-2 text-xs font-semibold tracking-wide text-color-secondary uppercase">{groupLabels[g]}</p>
              <ul>
                {groupItems.map((it) => (
                  <CaseListItem key={it.id} item={it} selected={it.id === selectedId} onSelect={onSelect} />
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
