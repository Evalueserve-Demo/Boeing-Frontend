import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UseQueryResult } from "@tanstack/react-query";
import QueryState from "@/components/common/QueryState";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import DateRangeFilter from "./DateRangeFilter";
import { categoryLabel, type MailCategory, type MailListResult, type MailRange, type MailSort } from "@/types/mailbox";

interface Props {
  title: string;
  query: UseQueryResult<MailListResult>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  sort: MailSort;
  onSortChange: (s: MailSort) => void;
  range: MailRange;
  from?: string | undefined;
  to?: string | undefined;
  onRangeChange: (v: { range: MailRange; from?: string; to?: string }) => void;
  onPageChange: (page: number) => void;
}

const Skeleton = () => (
  <div className="space-y-4 p-[18px]" aria-label="Loading mail">
    {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-[88px] animate-pulse rounded bg-color-background" />)}
  </div>
);

const subjectTone: Record<MailCategory, string> = {
  "ai-picked": "bg-color-bluetint text-color-primary",
  "ai-not-picked": "bg-color-purpletint text-color-purple",
  spam: "bg-color-graytint text-color-secondary",
};
const labelTone: Record<MailCategory, string> = {
  "ai-picked": "text-color-primary",
  "ai-not-picked": "text-color-purple",
  spam: "text-color-secondary",
};

export default function MailList({ title, query, selectedId, onSelect, sort, onSortChange, range, from, to, onRangeChange, onPageChange }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-color-border px-[18px] pb-3.5 pt-[18px]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-color-text">{title}</h2>
          <button onClick={() => onSortChange(sort === "newest" ? "oldest" : "newest")} className="mr-7 text-xs text-color-secondary hover:text-color-text">
            {sort === "newest" ? "Newest first" : "Oldest first"}
          </button>
        </div>
        <p className="mb-2 mt-2.5 text-xs font-medium text-color-secondary">Date range</p>
        {/* Previous preset/custom filter kept for future use:
            <DateRangeFilter range={range} from={from} to={to} onChange={onRangeChange} /> */}
        <Select value={range === "all" ? "all" : "latest"} onValueChange={(v) => onRangeChange({ range: v as MailRange })}>
          <SelectTrigger aria-label="Date range" className="h-9 rounded border-color-border bg-color-surface text-xs text-color-text shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">Latest</SelectItem>
            <SelectItem value="all">All</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <QueryState
          query={query}
          what="mail"
          skeleton={<Skeleton />}
          isEmpty={(d) => d.items.length === 0}
          empty={{ title: "No mail here", message: `Nothing in ${title} matches this date range or search.`, hint: "Try a wider date range." }}
        >
          {(d) => {
            const pages = Math.max(1, Math.ceil(d.total / d.pageSize));
            const start = (d.page - 1) * d.pageSize + 1;
            return (
              <>
                <ul>
                  {d.items.map((m) => {
                    const active = m.id === selectedId;
                    return (
                      <li key={m.id}>
                        <button
                          onClick={() => onSelect(m.id)}
                          aria-current={active ? "true" : undefined}
                          className={`relative block w-full px-[18px] pt-2 text-left ${active ? "bg-color-background" : "bg-color-surface hover:bg-color-background/60"}`}
                        >
                          {active && <span className="absolute inset-y-0 left-0 w-0.5 bg-color-primary" aria-hidden />}
                          <span className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                            <span className="truncate text-xs font-semibold text-color-text">{m.sender}</span>
                            <span className="text-[10px] text-color-secondary">{m.timeLabel}</span>
                          </span>
                          <span className={`mt-2 block truncate rounded-sm px-[7px] py-[5px] text-xs font-medium ${subjectTone[m.category]}`}>
                            {m.subject}
                          </span>
                          <span className="mt-2 block truncate text-[10px] text-color-secondary">{m.preview}</span>
                          <span className="mt-1.5 flex items-center justify-between border-b border-color-border pb-2.5 text-[10px]">
                            <span className={`font-medium ${labelTone[m.category]}`}>
                              {categoryLabel[m.category]} · {m.confidence}%
                            </span>
                            {(m.messageCount > 1 || m.attachmentCount > 0) && (
                              <span className="text-color-secondary">
                                {m.messageCount} message{m.messageCount === 1 ? "" : "s"}
                                {m.attachmentCount > 0 && ` · ${m.attachmentCount} attachments`}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between border-t border-color-border px-[18px] py-5">
                  <span className="text-xs text-color-secondary">{start}–{start + d.items.length - 1} of {d.total}</span>
                  <span className="text-[11px] text-color-secondary">Page {d.page} of {pages}</span>
                  <span className="flex gap-3">
                    <button aria-label="Previous page" disabled={d.page <= 1} onClick={() => onPageChange(d.page - 1)} className="grid h-8 w-8 place-items-center rounded border border-color-border bg-color-background text-color-text disabled:opacity-40">
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button aria-label="Next page" disabled={d.page >= pages} onClick={() => onPageChange(d.page + 1)} className="grid h-8 w-8 place-items-center rounded border border-color-border bg-color-surface text-color-text disabled:opacity-40">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </span>
                </div>
              </>
            );
          }}
        </QueryState>
      </div>
    </div>
  );
}
