import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ChevronRight, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { useMail } from "../hooks/useMailbox";
import { ErrorState } from "@/components/common/StateCard";
import { categoryLabel, type MailDetail as Mail, type MailMessage } from "@/types/mailbox";

interface Props {
  id: string | null;
  viewLabel: string;
  position: { index: number; total: number } | null;
  onBack: () => void;
}

const download = (name: string) => toast(`${name} is sample data`, { description: "Downloads work once the mailbox is connected." });

function Expanded({ m, mail, latest, onCollapse }: { m: MailMessage; mail: Mail; latest: boolean; onCollapse: () => void }) {
  return (
    <article className="rounded border border-color-border p-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-color-bluetint text-sm font-semibold text-color-primary" aria-hidden>
          {m.from.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-color-text">{m.from}</p>
          <p className="truncate text-xs text-color-secondary">{m.email}</p>
          <p className="mt-1 truncate text-xs text-color-secondary"><span className="font-medium text-color-text">To:</span> {m.to}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="whitespace-nowrap text-xs text-color-secondary">{m.dateLabel}</p>
          <button onClick={onCollapse} className="flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-color-primary hover:bg-color-bluetint">
            {latest ? "Latest" : "Collapse"} <ChevronUp className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="mt-4 space-y-4 border-t border-color-border pt-4 text-sm leading-relaxed text-color-text">
        {m.body.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
      </div>
      {m.sensitivity && <p className="mt-10 text-[11px] text-color-secondary">Sensitivity: {m.sensitivity}</p>}
      {m.attachments.length > 0 && (
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-color-text">
              Attachments ({m.attachments.length}) <span className="ml-2 text-[11px] font-normal text-color-secondary">1.3 MB total</span>
            </h3>
            <button onClick={() => download("Attachments")} className="text-xs font-medium text-color-primary hover:underline">Download all</button>
          </div>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {m.attachments.map((a) => (
              <li key={a.name} className="relative flex gap-4 rounded border border-color-border p-3.5 pb-8">
                <span className={`grid h-12 w-10 shrink-0 place-items-center rounded-sm text-[11px] font-bold ${a.kind === "PDF" ? "text-color-redtext" : "bg-color-background text-color-tealtext"}`}>{a.kind}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm text-color-text">{a.name}</span>
                  <span className="mt-1 block text-[11px] text-color-secondary">{a.kind === "XLS" ? "XLSX" : a.kind} · {a.size}</span>
                </span>
                <button aria-label={`Download ${a.name}`} onClick={() => download(a.name)} className="absolute bottom-2.5 right-3 text-color-primary">
                  <ArrowDown className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

export default function MailDetail({ id, viewLabel, position, onBack }: Props) {
  const q = useMail(id);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  useEffect(() => {
    const first = q.data?.messages[0]?.id;
    setExpanded(new Set(first ? [first] : []));
  }, [q.data?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!id)
    return (
      <div className="px-8 py-12">
        <h2 className="text-lg font-medium text-color-primary">Select a message</h2>
        <p className="mt-2 text-sm text-color-primary">Choose a message from {viewLabel} to view its content.</p>
      </div>
    );
  if (q.isPending) return <div className="m-6 h-64 animate-pulse rounded bg-color-background" aria-label="Loading message" />;
  if (q.isError) return <div className="p-6"><ErrorState what="this message" onRetry={() => void q.refetch()} /></div>;

  const mail = q.data;
  const toggle = (mid: string) => setExpanded((s) => { const n = new Set(s); if (n.has(mid)) n.delete(mid); else n.add(mid); return n; });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-color-border px-8">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-color-secondary lg:pointer-events-none">
          <ArrowLeft className="h-4 w-4 lg:hidden" /> Message
        </button>
        {position && <span className="text-xs text-color-secondary">{position.index} of {position.total}</span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <div className="max-w-[896px] px-2">
          <div className="mt-6 border-b border-color-border pb-5">
            <h2 className="text-xl font-semibold leading-snug text-color-text">{mail.subject}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-0.5 font-medium ${mail.category === "spam" ? "bg-color-background text-color-redtext" : "bg-color-bluetint text-color-primary"}`}>
                {categoryLabel[mail.category]} · {mail.confidence}%
              </span>
              <span className="text-color-secondary">{mail.messages.length} message{mail.messages.length === 1 ? "" : "s"}</span>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {mail.messages.map((m, i) =>
              expanded.has(m.id) ? (
                <Expanded key={m.id} m={m} mail={mail} latest={i === 0} onCollapse={() => toggle(m.id)} />
              ) : (
                <button key={m.id} onClick={() => toggle(m.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 rounded border border-color-border bg-color-background px-3.5 py-2 text-left hover:border-color-primary">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-color-text">{m.from}</span>
                    <span className="block truncate text-[11px] text-color-secondary">{m.preview}</span>
                  </span>
                  <span className="text-[11px] text-color-secondary">{m.dateLabel}</span>
                  <ChevronRight className="h-4 w-4 text-color-secondary" />
                </button>
              ),
            )}
          </div>
          <section className="mt-5 border-t border-color-border pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-color-text">Extracted references</h3>
              <span className="text-[11px] text-color-secondary">{mail.references.length} records</span>
            </div>
            <p className="mt-2 text-xs text-color-secondary">Invoice and purchase order references identified in the email body.</p>
            {mail.references.length > 0 ? (
              <div className="mt-4 overflow-x-auto rounded border border-color-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-color-background text-color-secondary">
                    <tr>{["Type", "Value", "Source", "Validation"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {mail.references.map((r) => (
                      <tr key={r.value} className="border-t border-color-border text-color-text">
                        <td className="px-4 py-2.5">{r.type}</td>
                        <td className="px-4 py-2.5 font-medium">{r.value}</td>
                        <td className="px-4 py-2.5 text-color-secondary">{r.source}</td>
                        <td className={`px-4 py-2.5 font-semibold ${r.validation === "VALID" ? "text-color-tealtext" : r.validation === "INVALID" ? "text-color-redtext" : "text-color-secondary"}`}>{r.validation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-xs text-color-secondary">No references found in this email.</p>
            )}
          </section>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-color-border px-8 py-2.5 text-[11px] text-color-secondary">
        <span>Scroll to read the full message and extracted references</span>
        <span>Read only</span>
      </div>
    </div>
  );
}
