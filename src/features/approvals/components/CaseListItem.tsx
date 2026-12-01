import { memo } from "react";
import CaseStatusBadge from "./CaseStatusBadge";
import type { ApprovalSummary } from "@/types/approvals";

interface Props {
  item: ApprovalSummary;
  selected: boolean;
  onSelect: (id: string) => void;
}

function CaseListItem({ item, selected, onSelect }: Props) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        aria-current={selected ? "true" : undefined}
        className={`relative flex w-full flex-col gap-1.5 border-b border-color-border px-3 py-3 text-left transition-colors outline-hidden focus-visible:bg-color-bluetint ${
          selected ? "bg-color-background" : "bg-color-surface hover:bg-color-background"
        }`}
      >
        {selected && <span className="absolute inset-y-0 left-0 w-0.5 bg-color-border" />}
        <span className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
          <span className={`truncate text-sm text-color-text ${selected ? "font-semibold" : "font-normal"}`}>{item.title}</span>
          <span className="text-xs text-color-secondary">{item.timeLabel}</span>
        </span>
        <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <span className="flex min-w-0 items-center gap-2 text-xs">
            <span className="shrink-0 text-color-primary">{item.invoice}</span>
            <span className="text-color-secondary">•</span>
            <span className="truncate text-color-secondary">{item.supplier}</span>
            {item.amount && <span className="shrink-0 text-color-secondary">{item.amount}</span>}
            {item.owner && <span className="hidden shrink-0 text-color-secondary sm:inline">{item.owner}</span>}
          </span>
          <CaseStatusBadge status={item.status} />
        </span>
        {item.status === "approved" && item.resolvedBy && (
          <span className="text-xs text-color-secondary">
            Approved by {item.resolvedBy} • {item.resolvedLabel}
          </span>
        )}
        <span className="truncate text-xs text-color-secondary">{item.preview}</span>
      </button>
    </li>
  );
}
export default memo(CaseListItem);
