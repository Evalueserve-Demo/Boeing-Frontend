interface Props {
  title: string;
  message: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
  role?: "alert" | "status";
}

/** Shared body for EmptyState and ErrorState (Figma: Emptystate / Errorstate). */
function StateCard({ title, message, hint, actionLabel, onAction, role = "status" }: Props) {
  return (
    <div role={role} className="flex w-full flex-col gap-space-8 rounded-[10px] border border-color-border bg-color-surface p-space-24">
      <p className="text-lg font-semibold text-color-text">{title}</p>
      <p className="text-xs text-color-secondary">{message}</p>
      <p className="text-xs text-color-secondary">{hint}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="flex h-11 items-center rounded-md bg-color-bluetint p-space-8 text-left text-xs font-medium text-color-primary transition-colors hover:bg-color-primary/10 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export const ErrorState = ({ what, onRetry }: { what: string; onRetry: () => void }) => (
  <StateCard
    role="alert"
    title="This section is unavailable"
    message={`Unable to load ${what}`}
    hint="Other analytics remain available."
    actionLabel="Try Again"
    onAction={onRetry}
  />
);

export const EmptyState = (p: { title: string; message: string; hint: string; actionLabel?: string; onAction?: () => void }) => (
  <StateCard {...p} />
);
