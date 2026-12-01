import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleX } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { REJECT_REASONS } from "@/types/approvals";
import { MAX_REASON, rejectSchema, rejectionText, type RejectForm } from "./rejectSchema";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  caseLabel: string;
  onConfirm: (reason: string) => void;
  pending: boolean;
}

const prefixes = ["A. ", "B. ", "C. ", ""];

/** Figma: RejectConfirmation + RejectionReasonExpandedMenu */
export default function RejectDialog({ open, onOpenChange, caseLabel, onConfirm, pending }: Props) {
  const { control, register, handleSubmit, watch, reset, formState } = useForm<RejectForm>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { custom: "" } as RejectForm,
    mode: "onChange",
  });
  useEffect(() => {
    if (open) reset({ custom: "" } as RejectForm);
  }, [open, reset]);
  const reason = watch("reason");
  const custom = watch("custom") ?? "";
  const { errors, isValid } = formState;
  const invalidCls = "border-color-red focus-visible:ring-color-red";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] gap-4 rounded-[12px] border-0 bg-color-surface p-6">
        <form onSubmit={handleSubmit((v) => onConfirm(rejectionText(v)))} className="flex flex-col gap-4" noValidate>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
              <CircleX className="h-5 w-5 text-color-red" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-semibold text-color-text">Reject supplier case</DialogTitle>
              <p className="truncate text-xs text-color-secondary">{caseLabel}</p>
            </div>
          </div>
          <DialogDescription className="text-sm text-color-text">Please select a rejection reason for the supplier case.</DialogDescription>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reject-reason" className="text-xs text-color-text">
              Reject reason <span className="text-color-red">*</span>
            </label>
            <Controller
              control={control}
              name="reason"
              render={({ field }) => (
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger id="reject-reason" aria-invalid={!field.value} className={`h-11 text-sm ${!field.value ? invalidCls : ""}`}>
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {REJECT_REASONS.map((r, i) => (
                      <SelectItem key={r} value={r} className={r === "Other" ? "font-semibold text-color-redtext" : "text-color-secondary"}>
                        {prefixes[i]}
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {!reason && <p className="text-xs text-color-redtext">Required before rejecting</p>}
          </div>

          {reason === "Other" && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reject-custom" className="text-xs text-color-text">
                Custom reason <span className="text-color-red">*</span>
              </label>
              <textarea
                id="reject-custom"
                rows={4}
                maxLength={MAX_REASON}
                placeholder="Enter a custom reason for the supplier..."
                aria-invalid={!!errors.custom || !custom.trim()}
                className={`resize-none rounded-md border px-3 py-2.5 text-sm text-color-text outline-hidden focus-visible:ring-2 ${!custom.trim() || errors.custom ? invalidCls : "border-color-border focus-visible:ring-color-primary"}`}
                {...register("custom")}
              />
              <div className="flex justify-between text-xs">
                <span className="text-color-redtext">{!custom.trim() ? "Required before rejecting" : errors.custom?.message}</span>
                <span className="text-color-secondary">
                  {custom.length} / {MAX_REASON}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => onOpenChange(false)} className="h-9 rounded-md border border-color-border px-4 text-sm text-color-text hover:bg-color-background outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || pending}
              className="h-9 rounded-md bg-color-red px-4 text-sm text-color-surface hover:bg-color-red/90 disabled:bg-color-background disabled:text-color-secondary disabled:border disabled:border-color-border outline-hidden focus-visible:ring-2 focus-visible:ring-color-red focus-visible:ring-offset-2"
            >
              {pending ? "Rejecting…" : "Reject"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
