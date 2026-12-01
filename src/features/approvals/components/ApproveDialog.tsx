import { CircleCheck, Mail } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  pending: boolean;
}

/** Figma: ApproveConfirmation */
export default function ApproveDialog({ open, onOpenChange, onConfirm, pending }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] gap-5 rounded-[12px] border-0 bg-color-surface p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-color-background">
            <CircleCheck className="h-5 w-5 text-color-primary" />
          </span>
          <DialogTitle className="text-lg font-semibold text-color-text">Approve Request</DialogTitle>
        </div>
        <DialogDescription className="text-sm text-color-text">Are you sure you want to approve this status request?</DialogDescription>
        <p className="flex items-center gap-2 rounded-md bg-color-background px-3 py-3 text-xs text-color-secondary">
          <Mail className="h-4 w-4 text-color-primary" /> After approval, the reply will be sent to draft mail
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => onOpenChange(false)} className="h-9 rounded-md border border-color-border px-4 text-sm text-color-text hover:bg-color-background outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={pending} className="h-9 rounded-md bg-color-primary px-4 text-sm text-color-surface hover:bg-color-primary/90 disabled:opacity-70 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary focus-visible:ring-offset-2">
            {pending ? "Approving…" : "Approve"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
