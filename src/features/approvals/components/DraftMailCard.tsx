import { useRef, useState } from "react";
import { Bold, Italic, List, PencilLine, RotateCcw, Underline } from "lucide-react";
import { toast } from "sonner";
import { sanitizeDraftHtml } from "@/lib/sanitize-html";
import IconButton from "./IconButton";
import { AttachmentChips, Panel } from "./Panels";
import { useSaveDraft } from "../hooks/useApprovals";
import type { ApprovalDetail } from "@/types/approvals";

type Cmd = "bold" | "italic" | "underline" | "insertUnorderedList";
const tools: { cmd: Cmd; label: string; icon: typeof Bold }[] = [
  { cmd: "bold", label: "Bold", icon: Bold },
  { cmd: "italic", label: "Italic", icon: Italic },
  { cmd: "underline", label: "Underline", icon: Underline },
  { cmd: "insertUnorderedList", label: "Bulleted list", icon: List },
];

/** Drafted reply: read-only view, or a rich-text editor while the case is pending. */
export default function DraftMailCard({ data }: { data: ApprovalDetail }) {
  const [editing, setEditing] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const save = useSaveDraft();
  const editable = data.status === "pending";
  const html = sanitizeDraftHtml(data.draftHtml);

  const exec = (cmd: Cmd) => {
    editorRef.current?.focus();
    // execCommand is deprecated but still the only zero-dependency way to toggle formatting in contentEditable.
    document.execCommand(cmd);
  };
  const onSave = () => {
    const next = editorRef.current?.innerHTML ?? "";
    save.mutate(
      { id: data.id, html: next },
      {
        onSuccess: () => {
          setEditing(false);
          toast.success("Draft saved");
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };
  const onRevert = () => {
    if (data.draftHtml === data.originalDraftHtml) {
      toast("Draft already matches the AI version");
      return;
    }
    save.mutate(
      { id: data.id, html: data.originalDraftHtml },
      { onSuccess: () => { setEditing(false); toast.success("Reverted to the AI draft"); }, onError: (e) => toast.error(e.message) },
    );
  };

  return (
    <Panel className="gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-color-text">Drafted mail</h3>
        <div className="flex gap-2">
          <IconButton label="Edit draft" disabled={!editable || editing} onClick={() => setEditing(true)}>
            <PencilLine className="h-4 w-4" />
          </IconButton>
          <IconButton label="Revert to AI draft" disabled={!editable || save.isPending} onClick={onRevert}>
            <RotateCcw className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      {editing ? (
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-md border border-color-border bg-color-surface">
            <div role="toolbar" aria-label="Formatting" className="flex items-center gap-1 border-b border-color-border px-2 py-1.5">
              {tools.map(({ cmd, label, icon: Icon }, i) => (
                <span key={cmd} className="flex items-center">
                  {i === 3 && <span className="mx-1 h-4 w-px bg-color-border" />}
                  <button
                    type="button"
                    aria-label={label}
                    title={label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => exec(cmd)}
                    className="rounded p-1.5 text-color-secondary hover:bg-color-background hover:text-color-text outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                </span>
              ))}
            </div>
            <div
              ref={editorRef}
              role="textbox"
              aria-multiline="true"
              aria-label="Draft mail"
              contentEditable
              suppressContentEditableWarning
              className="min-h-72 px-4 py-4 text-sm leading-relaxed text-color-secondary outline-hidden [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onSave} disabled={save.isPending} className="h-9 rounded-md bg-color-primary px-4 text-sm font-medium text-color-surface hover:bg-color-primary/90 disabled:opacity-70 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary focus-visible:ring-offset-2">
              {save.isPending ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="h-9 rounded-md border border-color-border bg-color-surface px-4 text-sm text-color-text hover:bg-color-background outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="text-sm leading-relaxed text-color-secondary [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      <AttachmentChips items={data.attachments} />
    </Panel>
  );
}
