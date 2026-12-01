import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toneFill, toneStroke } from "@/lib/tone";
import type { Tone } from "@/types/dashboard";

interface Row {
  label: string;
  count: number;
  share: number;
  tone: Tone;
}

export default function IdentifierLocationPieChart({ rows }: { rows: Row[] }) {
  return (
    <figure className="min-w-0 pt-space-8">
      <div className="h-60 w-full" role="img" aria-label={rows.map((row) => `${row.label}: ${row.count} occurrences, ${Number(row.share.toFixed(1))}%`).join("; ")}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={104} startAngle={90} endAngle={-270} stroke="var(--token-color-surface)" strokeWidth={3} isAnimationActive={false} labelLine={false}
              label={({ cx, cy, midAngle, outerRadius, percent }) => {
                const angle = -Number(midAngle) * Math.PI / 180;
                const radius = Number(outerRadius) * 0.65;
                if (Number(percent) <= 0) return null;
                return <text x={Number(cx) + radius * Math.cos(angle)} y={Number(cy) + radius * Math.sin(angle)} fill="var(--token-color-surface)" textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={600}>{Number((Number(percent) * 100).toFixed(1))}%</text>;
              }}>
              {rows.map((row) => <Cell key={row.label} fill={toneStroke[row.tone]} />)}
            </Pie>
            <Tooltip content={({ active, payload }) => {
              const row = payload?.[0]?.payload as Row | undefined;
              if (!active || !row) return null;
              return <div className="rounded-md border border-color-border bg-color-surface p-3 text-xs shadow-popover"><p className="font-medium text-color-text">{row.label}</p><p className="mt-1 text-color-secondary">{row.count} occurrences · {Number(row.share.toFixed(1))}%</p></div>;
            }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-space-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-color-secondary">
        {rows.map((row) => <span key={row.label} className="inline-flex items-center gap-2"><span className={`h-2 w-2 rounded-sm ${toneFill[row.tone]}`} />{row.label} · {row.count} occurrences</span>)}
      </figcaption>
    </figure>
  );
}