import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import MetricHelpButton from "@/components/common/MetricHelpButton";
import { toneFill, toneStroke } from "@/lib/tone";
import type { QualityMetric, TrendPoint } from "@/types/dashboard";

export default function QualityTrendChart({ trend, metrics }: { trend: TrendPoint[]; metrics: QualityMetric[] }) {
  const colorFor = (m: QualityMetric) => (m.tone === "neutral" ? "var(--token-color-text)" : toneStroke[m.tone]);
  return (
    <div className="flex flex-col gap-space-16">
      <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Chart legend">
        {metrics.map((m) => (
          <li key={m.id} className="flex items-center gap-1.5 text-xs text-color-text">
            <span className={`h-2 w-2 rounded-full ${m.tone === "neutral" ? "bg-color-text" : toneFill[m.tone]}`} />
            {m.label}
            <MetricHelpButton help={m.help} label={m.label} />
          </li>
        ))}
      </ul>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="var(--token-color-border)" vertical={false} />
            <XAxis dataKey="period" tick={{ fontSize: 11, fill: "var(--token-color-secondary)" }} axisLine={false} tickLine={false} />
            <YAxis domain={[88, 96]} ticks={[88, 90, 92, 94, 96]} tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 11, fill: "var(--token-color-secondary)" }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: number) => `${v.toFixed(1)}%`}
              contentStyle={{ borderRadius: 10, border: "1px solid var(--token-color-border)", fontSize: 12 }}
            />
            {metrics.map((m) => (
              <Line
                key={m.id}
                type="monotone"
                dataKey={m.id}
                name={m.label}
                stroke={colorFor(m)}
                strokeWidth={2}
                strokeDasharray={m.id === "precision" ? "4 3" : undefined}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
