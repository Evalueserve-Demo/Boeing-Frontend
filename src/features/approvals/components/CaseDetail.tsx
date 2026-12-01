import { useState } from "react";
import { ArrowLeft, Check, PanelRightClose, PanelRightOpen, RotateCcw, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/StateCard";
import { Skeleton } from "@/components/ui/skeleton";
import CaseStatusBadge from "./CaseStatusBadge";
import IconButton from "./IconButton";
import DraftMailCard from "./DraftMailCard";
import ApproveDialog from "./ApproveDialog";
import RejectDialog from "./RejectDialog";
import ReopenDialog from "./ReopenDialog";
import { ConversationThread, InvestigationSummary, RejectionDetails } from "./Panels";
import { useApprovalCase, useApprove, useFeedback, useReject, useReopen } from "../hooks/useApprovals";
import type { ApprovalDetail } from "@/types/approvals";

interface Props {
  id: string | null;
  listHidden: boolean;
  onToggleList: () => void;
  onBack: () => void;
  onResolved: (id: string) => void;
}

export function EmailDetailSkeleton() {
  const b = "bg-color-border/70";
  return (
    <div role="status" aria-label="Loading request" className="flex flex-col gap-5 p-6">
      <Skeleton className={`h-9 w-2/3 ${b}`} />
      <div className="flex items-center gap-3"><Skeleton className={`h-10 w-10 rounded-full ${b}`} /><div className="flex flex-1 flex-col gap-2"><Skeleton className={`h-4 w-40 ${b}`} /><Skeleton className={`h-3 w-56 ${b}`} /></div></div>
      <Skeleton className={`h-72 w-full rounded-[10px] ${b}`} />
      <Skeleton className={`h-28 w-full rounded-[10px] ${b}`} />
      <Skeleton className={`h-48 w-full rounded-[10px] ${b}`} />
    </div>
  );
}

const btn = "inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary disabled:opacity-60";

function Toolbar({ data, onApprove, onReject, onReopen, reopening, listHidden, onToggleList, onBack }: {
  data: ApprovalDetail; onApprove: () => void; onReject: () => void; onReopen: () => void; reopening: boolean;
  listHidden: boolean; onToggleList: () => void; onBack: () => void;
}) {
  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b border-color-border bg-color-surface px-5 py-2.5">
      <button type="button" onClick={onBack} aria-label="Back to list" className="mr-1 rounded-md p-1.5 text-color-secondary hover:text-color-text lg:hidden">
        <ArrowLeft className="h-4 w-4" />
      </button>
      {data.status === "pending" && (
        <>
          <button type="button" onClick={onApprove} className={`${btn} bg-color-primary text-color-surface hover:bg-color-primary/90`}>
            <Check className="h-4 w-4" /> Approve
          </button>
          <button type="button" onClick={onReject} className={`${btn} border border-color-border bg-color-surface text-color-text hover:bg-color-background`}>
            <X className="h-4 w-4" /> Reject
          </button>
          <span className="mx-1 h-6 w-px bg-color-border" />
        </>
      )}
      {data.status === "rejected" && (
        <>
          <button type="button" onClick={onReopen} disabled={reopening} className={`${btn} border border-color-border bg-color-surface text-color-text hover:bg-color-background`}>
            <RotateCcw className="h-4 w-4" /> {reopening ? "Reopening…" : "Reopen Investigation"}
          </button>
        </>
      )}
      <div className="ml-auto flex items-center gap-2">
        {data.status !== "pending" && (
          <IconButton label={listHidden ? "Show list" : "Hide list"} onClick={onToggleList} className="hidden lg:inline-flex">
            {listHidden ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
          </IconButton>
        )}
      </div>
    </div>
  );
}

export default function CaseDetail({ id, listHidden, onToggleList, onBack, onResolved }: Props) {
  const query = useApprovalCase(id);
  const approve = useApprove();
  const reject = useReject();
  const reopen = useReopen();
  const feedback = useFeedback();
  const [dialog, setDialog] = useState<"approve" | "reject" | "reopen" | null>(null);

  if (!id) return <div className="flex h-full items-center justify-center p-10 text-sm text-color-secondary">Select a request to see its details.</div>;
  if (query.isPending) return <EmailDetailSkeleton />;
  if (query.isError) return <div className="p-6"><ErrorState what="this request" onRetry={() => void query.refetch()} /></div>;
  const d = query.data;

  const doApprove = () =>
    approve.mutate(d.id, {
      onSuccess: () => { setDialog(null); toast.success("Request processed successfully"); onResolved(d.id); },
      onError: (e) => { setDialog(null); toast.error(e.message); },
    });
  const doReject = (reason: string) =>
    reject.mutate({ id: d.id, reason }, {
      onSuccess: () => { setDialog(null); toast.success("Request Rejected Successfully", { description: `Rejection email triggered for ${d.contact.name}. Audit log updated.` }); onResolved(d.id); },
      onError: (e) => { setDialog(null); toast.error(e.message); },
    });
  const doReopen = () =>
    reopen.mutate(d.id, { onSuccess: () => { setDialog(null); toast.success("Investigation reopened", { description: "It’s back in Pending." }); }, onError: (e) => { setDialog(null); toast.error(e.message); } });
  const vote = (v: "up" | "down") => feedback.mutate({ id: d.id, value: d.feedback === v ? null : v });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <Toolbar data={d} onApprove={() => setDialog("approve")} onReject={() => setDialog("reject")} onReopen={() => setDialog("reopen")} reopening={reopen.isPending} listHidden={listHidden} onToggleList={onToggleList} onBack={onBack} />
      <article className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-5 px-5 py-6 lg:px-6">
          {(d.status !== "pending" || d.paymentTag) && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-color-secondary">
              {d.status === "pending" && d.paymentTag ? (
                <>
                  <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-color-tealtint px-2 font-medium text-color-tealtext"><span className="h-1.5 w-1.5 rounded-full bg-color-teal" />{d.paymentTag.label}</span>
                  {d.paymentTag.reference}
                </>
              ) : (
                <>
                  <CaseStatusBadge status={d.status} />
                  {d.completedLabel}
                </>
              )}
            </div>
          )}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <h2 className="text-2xl font-semibold text-color-text lg:text-[30px] lg:leading-tight">{d.title}</h2>
            {d.status === "pending" && (
              <div className="flex gap-2 pt-1">
                <IconButton label="Helpful" active={d.feedback === "up"} onClick={() => vote("up")} className="rounded-full"><ThumbsUp className="h-4 w-4" /></IconButton>
                <IconButton label="Not helpful" active={d.feedback === "down"} onClick={() => vote("down")} className="rounded-full"><ThumbsDown className="h-4 w-4" /></IconButton>
              </div>
            )}
          </div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-color-border pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-color-bluetint text-xs font-semibold text-color-primary">{d.contact.initials}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-color-text">{d.contact.name}</p>
              <p className="truncate text-xs text-color-secondary">{d.contact.role ? `${d.contact.role} • ` : ""}{d.contact.email}</p>
            </div>
            <p className="hidden text-xs text-color-secondary sm:block">{d.receivedFull}</p>
          </div>
          {d.status !== "approved" && <DraftMailCard key={`${d.id}-${d.draftHtml.length}`} data={d} />}
          {d.status === "rejected" && d.rejection && <RejectionDetails rejection={d.rejection} />}
          {d.summary && <InvestigationSummary text={d.summary} />}
          <ConversationThread thread={d.thread} />
        </div>
      </article>
      <ApproveDialog open={dialog === "approve"} onOpenChange={(v) => setDialog(v ? "approve" : null)} onConfirm={doApprove} pending={approve.isPending} />
      <ReopenDialog open={dialog === "reopen"} onOpenChange={(v) => setDialog(v ? "reopen" : null)} onConfirm={doReopen} pending={reopen.isPending} />
      <RejectDialog open={dialog === "reject"} onOpenChange={(v) => setDialog(v ? "reject" : null)} caseLabel={`${d.id} • ${d.title}`} onConfirm={doReject} pending={reject.isPending} />
    </div>
  );
}
