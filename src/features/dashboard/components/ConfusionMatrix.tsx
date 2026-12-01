import { Link } from "@tanstack/react-router";

/** Figma: Confusionmatrixcell — intensity scales with share of the row. */
function cellClass(value: number, rowTotal: number, diagonal: boolean) {
  const share = rowTotal ? value / rowTotal : 0;
  if (diagonal) return share > 0.85 ? "bg-color-primary text-color-surface" : "bg-color-primary/80 text-color-surface";
  return share > 0.08 ? "bg-color-primary/15 text-color-primary" : "bg-color-bluetint text-color-primary";
}

export default function ConfusionMatrix({ labels, values }: { labels: string[]; values: number[][] }) {
  const total = values.flat().reduce((a, b) => a + b, 0);
  const correct = values.reduce((a, row, i) => a + (row[i] ?? 0), 0);
  return (
    <div className="flex flex-col gap-space-16">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px] border-separate border-spacing-1 text-xs">
          <caption className="sr-only">Confusion matrix: actual category by row, predicted by column</caption>
          <thead>
            <tr>
              <th />
              <th colSpan={labels.length} className="pb-1 text-center font-semibold text-color-secondary">
                PREDICTED
              </th>
            </tr>
            <tr>
              <th className="text-left font-semibold text-color-secondary">ACTUAL</th>
              {labels.map((l) => (
                <th key={l} scope="col" className="px-1 text-center font-medium text-color-text">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((row, r) => {
              const rowTotal = row.reduce((a, b) => a + b, 0);
              return (
                <tr key={labels[r]}>
                  <th scope="row" className="w-20 pr-2 text-left font-medium text-color-text">
                    {labels[r]}
                  </th>
                  {row.map((v, c) => (
                    <td
                      key={c}
                      className={`h-12 rounded-sm text-center text-base font-semibold tabular-nums ${cellClass(v, rowTotal, r === c)}`}
                      aria-label={`Actual ${labels[r]}, predicted ${labels[c]}: ${v}`}
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-xs text-color-secondary">
        Fewer
        <span className="h-2 w-6 rounded-sm bg-color-bluetint" />
        <span className="h-2 w-6 rounded-sm bg-color-primary/15" />
        <span className="h-2 w-6 rounded-sm bg-color-primary/80" />
        <span className="h-2 w-6 rounded-sm bg-color-primary" />
        More cases
      </div>
      <p className="text-xs text-color-secondary">
        Diagonal = correct · {correct} correct / {total.toLocaleString("en-US")} = {total ? ((correct / total) * 100).toFixed(1) : "0.0"}%
      </p>
      <Link
        to="/dashboard"
        hash="evaluation-examples"
        className="flex h-10 items-center rounded-md border border-color-border px-3 text-xs font-medium text-color-primary transition-colors hover:bg-color-bluetint outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
      >
        View Evaluation Details
      </Link>
    </div>
  );
}
