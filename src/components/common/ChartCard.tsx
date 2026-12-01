import type { ReactNode } from "react";
import MetricHelpButton from "./MetricHelpButton";
import type { MetricHelp } from "@/types/dashboard";

interface Props {
  title: string;
  subtitle?: string;
  help?: MetricHelp | string;
  children: ReactNode;
  className?: string;
}

export default function ChartCard({ title, subtitle, help, children, className }: Props) {
  return (
    <section
      aria-label={title}
      className={`flex min-w-0 flex-col gap-space-8 rounded-[10px] border border-color-border bg-color-surface p-space-24 shadow-card ${className ?? ""}`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-space-8">
        <h3 className="truncate text-lg font-semibold text-color-text">{title}</h3>
        {help && <MetricHelpButton help={help} label={title} />}
      </div>
      {subtitle && <p className="text-xs text-color-secondary">{subtitle}</p>}
      {children}
    </section>
  );
}
