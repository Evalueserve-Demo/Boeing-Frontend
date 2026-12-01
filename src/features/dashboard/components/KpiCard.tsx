import { memo } from "react";
import { Clock3, FilePenLine, Mail, Receipt, PieChart, Timer, UserRoundX, type LucideIcon } from "lucide-react";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import { toneText } from "@/lib/tone";
import type { KpiMetric } from "@/types/dashboard";

const icons: Record<KpiMetric["id"], { icon: LucideIcon; tone: string }> = {
  received: { icon: Mail, tone: "text-color-primary" },
  paymentRelated: { icon: Receipt, tone: "text-color-primary" },
  draftReady: { icon: FilePenLine, tone: "text-color-tealtext" },
  escalations: { icon: UserRoundX, tone: "text-color-ambertext" },
  coverage: { icon: PieChart, tone: "text-color-primary" },
  avgTurnaround: { icon: Clock3, tone: "text-color-tealtext" },
  p95Turnaround: { icon: Timer, tone: "text-color-secondary" },
};

/** Figma: Metriccard* (automation KPI). */
function KpiCard({ metric }: { metric: KpiMetric; updatedAt: string }) {
  const { icon: Icon, tone } = icons[metric.id];
  return (
    <article className="flex h-56 flex-col gap-space-8 rounded-[10px] border border-color-border bg-color-surface p-space-24 shadow-card">
      <div className="grid h-7 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
        <Icon className={`h-5 w-5 ${tone}`} strokeWidth={1.75} />
        <h3 className="truncate text-sm font-medium text-color-text">{metric.label}</h3>
        <MetricHelpButton help={metric.help} label={metric.label} />
      </div>
      <p className="text-[34px] font-semibold leading-normal text-color-text">{metric.value}</p>
      <p className="text-xs text-color-secondary">{metric.description}</p>
      {metric.progress !== undefined && (
        <div
          role="progressbar"
          aria-valuenow={Math.round(metric.progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={metric.label}
          className="h-1 w-full overflow-hidden rounded-full bg-color-bluetint"
        >
          <div className="h-full rounded-full bg-color-primary" style={{ width: `${metric.progress * 100}%` }} />
        </div>
      )}
      <p className={`text-xs font-medium ${toneText[metric.contextTone]}`}>{metric.context}</p>
    </article>
  );
}
export default memo(KpiCard);
