import { useId, useState, type ReactNode } from "react";
import { AlertTriangle, ChevronDown, FileSpreadsheet, FileText, MessagesSquare, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Attachment, Rejection, ThreadMessage } from "@/types/approvals";

export const Panel = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section className={`flex flex-col gap-3 rounded-[10px] bg-color-background p-space-16 ${className ?? ""}`}>{children}</section>
);

export function AttachmentChips({ items }: { items: Attachment[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-color-secondary">Attachments</span>
      {items.map((a) => {
        const Icon = a.kind === "sheet" ? FileSpreadsheet : FileText;
        return (
          <span key={a.name} className="grid min-h-8 max-w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-color-border bg-color-surface px-2.5 py-1.5 text-xs text-color-text">
            <Icon className={`h-3.5 w-3.5 ${a.kind === "sheet" ? "text-color-teal" : "text-color-red"}`} />
            <span className="min-w-0 break-all">{a.name}</span>
            <span className="text-[11px] text-color-secondary">{a.size}</span>
          </span>
        );
      })}
    </div>
  );
}

export function InvestigationSummary({ text }: { text: string }) {
  return (
    <Panel>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-color-text">
        <MessagesSquare className="h-4 w-4 text-color-primary" /> Investigation Summary
      </h3>
      <p className="text-sm text-color-secondary">{text}</p>
    </Panel>
  );
}

function Collapsible({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const id = `panel-${title.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <Panel>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 self-start rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
        <MessagesSquare className="h-4 w-4 text-color-primary" />
        <span className="text-sm font-semibold text-color-text">{title}</span>
        <span className="text-xs text-color-secondary">{meta}</span>
        <ChevronDown className={`h-4 w-4 text-color-secondary transition-transform duration-150 ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && <div id={id} className="flex flex-col gap-2.5">{children}</div>}
    </Panel>
  );
}

export const InvestigationLogs = ({ logs }: { logs: string[] }) => (
  <Collapsible title="Investigation logs" meta={`${logs.length} steps`}>
    {logs.map((l) => (
      <p key={l} className="rounded-md border border-color-border bg-color-surface px-3 py-3 text-sm text-color-text">{l}</p>
    ))}
  </Collapsible>
);

function ConversationMessage({ message }: { message: ThreadMessage }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const attachments = message.attachments ?? [];
  return (
    <article className="overflow-hidden rounded-md border border-color-border bg-color-surface">
      <Button
        type="button"
        variant="ghost"
        aria-label={`Email from ${message.from} at ${message.time}`}
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
        className="grid h-auto w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 rounded-none px-3 py-3 text-left whitespace-normal hover:bg-color-background"
      >
        <span className="min-w-0 truncate text-sm font-semibold text-color-text">{message.from}</span>
        <span className="flex items-center gap-2 text-xs font-normal text-color-secondary">
          {attachments.length > 0 && <Paperclip className="h-3.5 w-3.5" aria-label={`${attachments.length} attachments`} />}
          {message.time}
          <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </span>
        <span className="col-span-2 min-w-0 truncate text-xs font-normal text-color-secondary">{message.subject ?? message.body}</span>
      </Button>
      {open && (
        <div id={contentId} className="space-y-4 border-t border-color-border px-3 py-4">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
            <dt className="text-color-secondary">From</dt><dd className="break-words text-color-text">{message.from}</dd>
            {message.to && <><dt className="text-color-secondary">To</dt><dd className="break-words text-color-text">{message.to}</dd></>}
            <dt className="text-color-secondary">Time</dt><dd className="text-color-text">{message.time}</dd>
            {message.subject && <><dt className="text-color-secondary">Subject</dt><dd className="break-words text-color-text">{message.subject}</dd></>}
          </dl>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-color-text">{message.body}</p>
          <AttachmentChips items={attachments} />
        </div>
      )}
    </article>
  );
}

export const ConversationThread = ({ thread }: { thread: ThreadMessage[] }) => (
  <Collapsible title="Conversation thread" meta={`${thread.length} messages`}>
    {thread.map((message, i) => <ConversationMessage key={i} message={message} />)}
  </Collapsible>
);

export function RejectionDetails({ rejection }: { rejection: Rejection }) {
  const rows: [string, string][] = [
    ["Rejection reason", rejection.reason],
    ["Rejected by", rejection.by],
    ["Rejected timestamp", rejection.at],
  ];
  return (
    <Panel>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-color-text">
        <AlertTriangle className="h-4 w-4 fill-color-red text-color-red" /> Rejection details
      </h3>
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-color-secondary">{k}</p>
          <p className="text-sm text-color-text">{v}</p>
        </div>
      ))}
    </Panel>
  );
}
