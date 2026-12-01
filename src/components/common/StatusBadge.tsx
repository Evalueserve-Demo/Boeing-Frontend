import { RefreshCw } from "lucide-react";

type Status = "idle" | "loading" | "refreshing" | "error";
const copy: Record<Status, string> = {
  idle: "Up to date",
  loading: "Loading…",
  refreshing: "Refreshing…",
  error: "Some sections failed",
};

export default function StatusBadge({ status }: { status: Status }) {
  const error = status === "error";
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-xs font-medium ${
        error ? "bg-color-ambertint text-color-ambertext" : "bg-color-bluetint text-color-primary"
      }`}
    >
      {(status === "loading" || status === "refreshing") && <RefreshCw className="h-3 w-3 animate-spin" />}
      {copy[status]}
    </span>
  );
}
