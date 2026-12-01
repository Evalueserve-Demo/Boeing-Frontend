import { useEffect, useState } from "react";
import CaseList from "./components/CaseList";
import CaseDetail from "./components/CaseDetail";
import AppHeader from "./components/AppHeader";
import { useApprovalList } from "./hooks/useApprovals";
import { viewConfig, type ApprovalView } from "./config";
import type { ApprovalRange, ApprovalSort } from "@/types/approvals";

interface Props {
  view: ApprovalView;
  selectedId: string | null;
  sort: ApprovalSort;
  range: ApprovalRange;
  onChange: (patch: { case?: string | undefined; sort?: ApprovalSort; range?: ApprovalRange }) => void;
}

/** List + detail for every approvals tab; the tab only changes which status is listed. */
export default function ApprovalsPage({ view, selectedId, sort, range, onChange }: Props) {
  const cfg = viewConfig[view];
  const list = useApprovalList({ status: cfg.status, sort, range });
  const [listHidden, setListHidden] = useState(false);
  const items = list.data?.items;
  const first = items?.[0]?.id;
  const activeId = selectedId ?? first ?? null;

  // After a case leaves this tab (approved/rejected/reopened), move to the first remaining one.
  useEffect(() => {
    if (selectedId && items && !items.some((i) => i.id === selectedId) && !list.isFetching) onChange({ case: undefined });
  }, [items, selectedId, list.isFetching, onChange]);

  return (
    <div className="flex h-screen min-h-0 flex-col">
      {cfg.showAppHeader && <AppHeader />}
      <div className="flex min-h-0 flex-1">
        <div className={`${selectedId ? "hidden lg:flex" : "flex"} ${listHidden ? "lg:hidden" : ""} w-full shrink-0 flex-col border-r border-color-border lg:w-[422px]`}>
          <CaseList
            view={view}
            query={list}
            selectedId={activeId}
            onSelect={(id) => onChange({ case: id })}
            sort={sort}
            range={range}
            onSortChange={(s) => onChange({ sort: s })}
            onRangeChange={(r) => onChange({ range: r })}
          />
        </div>
        <div className={`${selectedId ? "flex" : "hidden lg:flex"} min-w-0 flex-1 flex-col bg-color-surface`}>
          <CaseDetail
            id={activeId}
            listHidden={listHidden}
            onToggleList={() => setListHidden((v) => !v)}
            onBack={() => onChange({ case: undefined })}
            onResolved={(id) => { if (view !== "all") onChange({ case: undefined }); else onChange({ case: id }); }}
          />
        </div>
      </div>
    </div>
  );
}
