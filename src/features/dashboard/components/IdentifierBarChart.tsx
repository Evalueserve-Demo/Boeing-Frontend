import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toneFill, toneStroke } from "@/lib/tone";
import type { Tone } from "@/types/dashboard";

interface Row {
  label: string;
  count: number;
  unit: string;
  share: number;
  tone: Tone;
}

export default function IdentifierBarChart({ rows }: { rows: Row[] }) {
  return (
    <figure className="min-w-0 pt-space-8">
      <div className="h-60 w-full" role="img" aria-label={rows.map((row) => `${row.label}: ${row.count} ${row.unit}, ${Number(row.share.toFixed(1))}%`).join("; ")}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows.map((row) => ({ ...row, axisLabel: row.label.replace("identifiers", "IDs").replace("identifier", "ID") }))} margin={{ top: 24, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--token-color-border)" strokeDasharray="3 3" />
            <XAxis dataKey="axisLabel" axisLine={false} tickLine={false} tick={{ fill: "var(--token-color-secondary)", fontSize: 12 }} tickMargin={12} height={40} interval={0} />
            <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value: number) => `${value}%`} axisLine={false} tickLine={false} tick={{ fill: "var(--token-color-secondary)", fontSize: 11 }} />
            <Tooltip cursor={false} content={({ active, payload }) => {
              const row = payload?.[0]?.payload as Row | undefined;
              if (!active || !row) return null;
              return <div className="rounded-md border border-color-border bg-color-surface p-3 text-xs shadow-popover"><p className="font-medium text-color-text">{row.label}</p><p className="mt-1 text-color-secondary">{row.count} {row.unit} · {Number(row.share.toFixed(1))}%</p></div>;
            }} />
            <Bar dataKey="share" maxBarSize={72} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {rows.map((row) => <Cell key={row.label} fill={toneStroke[row.tone]} />)}
              <LabelList dataKey="share" position="top" formatter={(value: number) => `${Number(value.toFixed(1))}%`} fill="var(--token-color-text)" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-space-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-color-secondary">
        {rows.map((row) => <span key={row.label} className="inline-flex items-center gap-2"><span className={`h-2 w-2 rounded-sm ${toneFill[row.tone]}`} />{row.label} · {row.count} {row.unit}</span>)}
      </figcaption>
    </figure>
  );
}