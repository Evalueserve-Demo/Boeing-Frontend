import { RotateCcw } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  pending: boolean;
}

export default function ReopenDialog({ open, onOpenChange, onConfirm, pending }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] gap-5 rounded-[12px] border-0 bg-color-surface p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-color-background">
            <RotateCcw className="h-5 w-5 text-color-primary" />
          </span>
          <DialogTitle className="text-lg font-semibold text-color-text">Reopen ticket</DialogTitle>
        </div>
        <DialogDescription className="text-sm text-color-text">Do you want to reopen this ticket? It will move back to Pending.</DialogDescription>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => onOpenChange(false)} className="h-9 rounded-md border border-color-border px-4 text-sm text-color-text hover:bg-color-background outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">No</button>
          <button type="button" onClick={onConfirm} disabled={pending} className="h-9 rounded-md bg-color-primary px-4 text-sm text-color-surface hover:bg-color-primary/90 disabled:opacity-70 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary focus-visible:ring-offset-2">
            {pending ? "Reopening…" : "Yes"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
