import { useState } from "react";
import { Check, ChevronDown, ChevronRight, ChevronUp, CalendarDays } from "lucide-react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import type { MailRange } from "@/types/mailbox";

export interface RangePreset { value: string; label: string }
const mailPresets: RangePreset[] = [
  { value: "all", label: "All" },
  { value: "1d", label: "1 day" },
  { value: "1w", label: "1 week" },
  { value: "1m", label: "1 month" },
];

const iso = (d: Date) => format(d, "yyyy-MM-dd");
const pretty = (s: string) => format(parseISO(s), "MMM d, yyyy");

export function rangeLabel(range: string, from?: string, to?: string, presets: RangePreset[] = mailPresets) {
  if (range === "custom" && from && to) return `${format(parseISO(from), "MMM d")} – ${pretty(to)}`;
  return presets.find((p) => p.value === range)?.label ?? "1 month";
}

interface Props {
  range: MailRange;
  from?: string | undefined;
  to?: string | undefined;
  onChange: (v: { range: MailRange; from?: string; to?: string }) => void;
  /** Preset options; defaults to the mailbox ones. Values are passed back as `range`. */
  presets?: RangePreset[];
}

export default function DateRangeFilter({ range, from, to, onChange, presets = mailPresets }: Props) {
  const [open, setOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>();

  const openCustom = () => {
    setOpen(false);
    setDraft(from && to ? { from: parseISO(from), to: parseISO(to) } : { from: new Date(2026, 10, 1), to: new Date(2026, 10, 18) });
    setCustomOpen(true);
  };
  const days = draft?.from && draft.to ? differenceInCalendarDays(draft.to, draft.from) + 1 : 0;

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          className={`flex h-9 w-full items-center justify-between rounded border bg-color-surface px-3 text-left text-xs text-color-text ${open ? "border-color-primary" : "border-color-border"}`}
          aria-label="Date range"
        >
          <span>{rangeLabel(range, from, to, presets)}</span>
          {open ? <ChevronUp className="h-4 w-4 text-color-secondary" /> : <ChevronDown className="h-4 w-4 text-color-secondary" />}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-1.5">
          <ul role="listbox" aria-label="Date range options">
            {presets.map((p) => {
              const active = range === p.value;
              return (
                <li key={p.value}>
                  <button
                    role="option"
                    aria-selected={active}
                    onClick={() => { onChange({ range: p.value as MailRange }); setOpen(false); }}
                    className={`flex w-full items-center justify-between rounded px-3 py-2.5 text-sm ${active ? "bg-color-bluetint font-semibold text-color-primary" : "text-color-text hover:bg-color-background"}`}
                  >
                    {p.label}
                    {active && <Check className="h-4 w-4" />}
                  </button>
                </li>
              );
            })}
            <li className="mx-2 my-1 h-px bg-color-border" aria-hidden />
            <li>
              <button
                role="option"
                aria-selected={range === "custom"}
                onClick={openCustom}
                className={`flex w-full items-center justify-between rounded px-3 py-2.5 text-sm ${range === "custom" ? "bg-color-bluetint font-semibold text-color-primary" : "text-color-text hover:bg-color-background"}`}
              >
                Custom date
                <ChevronRight className="h-4 w-4 text-color-secondary" />
              </button>
            </li>
          </ul>
        </PopoverContent>
      </Popover>

      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[420px] max-h-[calc(100dvh-2rem)] overflow-y-auto gap-0 p-4">
          <DialogTitle className="text-xl font-semibold text-color-text">Custom date</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-color-secondary">Show data within this date range.</DialogDescription>
          <div className="mt-3 grid grid-cols-2 gap-4">
            {(["from", "to"] as const).map((k) => (
              <div key={k}>
                <p className="mb-1 text-sm font-medium text-color-text">{k === "from" ? "Start date" : "End date"}</p>
                <div className={`flex h-9 items-center justify-between rounded border px-3 text-sm text-color-text ${k === "to" ? "border-color-primary" : "border-color-border"}`}>
                  {draft?.[k] ? format(draft[k], "MMM d, yyyy") : "—"}
                  <CalendarDays className="h-4 w-4 text-color-secondary" aria-hidden />
                </div>
              </div>
            ))}
          </div>
          <Calendar
            mode="range"
            selected={draft}
            onSelect={setDraft}
            weekStartsOn={1}
            defaultMonth={draft?.from ?? new Date(2026, 10, 1)}
            className="mt-2 w-full p-0 [--cell-size:2rem] [&_.rdp-month]:gap-2 [&_.rdp-week]:mt-1 [&_.rdp-day]:aspect-auto [&_.rdp-day_button]:aspect-auto [&_.rdp-day_button]:h-8"
          />
          <div className="mt-2 border-t border-color-border pt-2">
            <p className="text-sm font-medium text-color-text">
              {draft?.from && draft.to ? `${format(draft.from, "MMM d")} – ${format(draft.to, "MMM d, yyyy")}` : "Pick a start and end date"}
            </p>
            <p className="text-xs text-color-secondary">{days ? `${days} day${days === 1 ? "" : "s"} selected` : " "}</p>
          </div>
          <div className="mt-3 flex justify-end gap-3">
            <button onClick={() => setCustomOpen(false)} className="h-9 rounded border border-color-border px-5 text-sm text-color-text hover:bg-color-background">Cancel</button>
            <button
              disabled={!draft?.from || !draft.to}
              onClick={() => { if (draft?.from && draft.to) { onChange({ range: "custom", from: iso(draft.from), to: iso(draft.to) }); setCustomOpen(false); } }}
              className="h-9 rounded bg-color-primary px-6 text-sm font-semibold text-color-surface disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
