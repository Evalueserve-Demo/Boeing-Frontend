import { memo } from "react";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import { toneText } from "@/lib/tone";
import type { MetricHelp, Tone } from "@/types/dashboard";

interface Props {
  label: string;
  value: string;
  description: string;
  tone: Tone;
  help: MetricHelp;
  updatedAt: string;
  size?: "sm" | "md";
}

/** Figma: Health* and Quality* compact metric cards. */
function StatCard({ label, value, description, tone, help, size = "sm" }: Props) {
  return (
    <article className={`flex flex-col gap-space-8 rounded-[10px] border border-color-border bg-color-surface p-space-16 ${size === "md" ? "min-h-40" : "min-h-[148px]"}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-space-8">
        <h3 className="truncate text-xs font-medium text-color-secondary">{label}</h3>
        <MetricHelpButton help={help} label={label} />
      </div>
      <p className={`font-semibold leading-normal ${size === "md" ? "text-[28px]" : "text-[26px]"} ${tone === "neutral" ? "text-color-secondary" : toneText[tone]}`}>
        {value}
      </p>
      <p className="text-xs text-color-secondary">{description}</p>
    </article>
  );
}
export default memo(StatCard);
