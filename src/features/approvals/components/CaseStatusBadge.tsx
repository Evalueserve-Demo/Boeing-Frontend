import type { ApprovalStatus } from "@/types/approvals";

const styles: Record<ApprovalStatus, { label: string; cls: string; dot: string }> = {
  pending: { label: "Pending", cls: "bg-color-ambertint text-color-redtext", dot: "bg-color-red" },
  approved: { label: "Approved", cls: "bg-color-tealtint text-color-tealtext", dot: "bg-color-teal" },
  rejected: { label: "Rejected", cls: "bg-transparent text-color-redtext", dot: "bg-color-red" },
};

export default function CaseStatusBadge({ status, className }: { status: ApprovalStatus; className?: string }) {
  const s = styles[status];
  return (
    <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium ${s.cls} ${className ?? ""}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
