import MailboxHeader from "./components/MailboxHeader";
import MailList from "./components/MailList";
import MailDetail from "./components/MailDetail";
import { useMailList } from "./hooks/useMailbox";
import type { MailRange, MailSort, MailView } from "@/types/mailbox";

export interface MailboxPatch {
  mail?: string | undefined;
  sort?: MailSort;
  range?: MailRange;
  from?: string | undefined;
  to?: string | undefined;
  q?: string | undefined;
  page?: number;
}

interface Props {
  view: MailView;
  title: string;
  selectedId: string | null;
  sort: MailSort;
  range: MailRange;
  from?: string | undefined;
  to?: string | undefined;
  q: string;
  page: number;
  onChange: (patch: MailboxPatch) => void;
}

export const PAGE_SIZE = 8;

/** Read-only mailbox: one list + message screen for every mailbox tab. */
export default function MailboxPage({ view, title, selectedId, sort, range, from, to, q, page, onChange }: Props) {
  const list = useMailList({
    view, sort, range, page, pageSize: PAGE_SIZE,
    ...(range === "custom" && from ? { from } : {}),
    ...(range === "custom" && to ? { to } : {}),
    ...(q ? { q } : {}),
  });
  const d = list.data;
  const idx = d && selectedId ? d.items.findIndex((i) => i.id === selectedId) : -1;
  const position = d && idx >= 0 ? { index: (d.page - 1) * d.pageSize + idx + 1, total: d.total } : null;

  return (
    <div className="flex h-screen min-h-0 flex-col bg-color-surface">
      <MailboxHeader total={d?.mailboxTotal} q={q} onSearch={(text) => onChange({ q: text || undefined, page: 1 })} />
      <div className="flex min-h-0 flex-1">
        <div className={`${selectedId ? "hidden lg:flex" : "flex"} w-full shrink-0 flex-col border-r border-color-border lg:w-[420px]`}>
          <MailList
            title={title}
            query={list}
            selectedId={selectedId}
            onSelect={(id) => onChange({ mail: id })}
            sort={sort}
            onSortChange={(s) => onChange({ sort: s, page: 1 })}
            range={range}
            from={from}
            to={to}
            onRangeChange={(v) => onChange({ range: v.range, from: v.from, to: v.to, page: 1 })}
            onPageChange={(p) => onChange({ page: p })}
          />
        </div>
        <div className={`${selectedId ? "flex" : "hidden lg:flex"} min-w-0 flex-1 flex-col`}>
          <MailDetail id={selectedId} viewLabel={title} position={position} onBack={() => onChange({ mail: undefined })} />
        </div>
      </div>
    </div>
  );
}
