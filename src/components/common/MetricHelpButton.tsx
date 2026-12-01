import { useRef, useState } from "react";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { MetricHelp } from "@/types/dashboard";

interface Props {
  help: MetricHelp | string;
  label: string;
  className?: string;
}

/**
 * Info icon that opens a 320px help popover on hover, click, tap, Enter or Space; Esc dismisses.
 * Pass a string for a short dark tooltip-style explanation.
 */
export default function MetricHelpButton({ help, label, className }: Props) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpen = (v: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(v), v ? 120 : 150);
  };
  const hoverProps = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && hoverOpen(true),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && hoverOpen(false),
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        {...hoverProps}
        aria-label={`About ${label}`}
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-color-secondary transition-colors hover:text-color-text outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary ${className ?? ""}`}
      >
        <Info className="h-4 w-4" strokeWidth={1.75} />
      </PopoverTrigger>
      {typeof help === "string" ? (
        <PopoverContent
          {...hoverProps}
          side="top"
          className="w-max max-w-64 rounded-[10px] border-0 bg-color-text px-3.5 py-3 text-xs text-color-surface shadow-popover"
        >
          {help}
        </PopoverContent>
      ) : (
        <PopoverContent
          {...hoverProps}
          align="end"
          className="flex w-80 flex-col gap-space-16 rounded-[10px] border border-color-border bg-color-surface p-space-16 text-color-text shadow-popover"
        >
          <p className="text-base font-semibold">{help.title}</p>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold">What does it mean?</p>
            <p className="text-xs">{help.meaning}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold">Why does it matter?</p>
            <p className="text-xs">{help.why}</p>
          </div>
          <div className="flex flex-col gap-space-8 rounded-md bg-color-bluetint p-space-8">
            <p className="text-xs font-semibold text-color-primary">Calculation formula</p>
            <p className="text-xs text-color-primary">{help.formula}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold">Data source</p>
            <p className="font-mono text-xs">{help.source}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="self-start text-xs font-medium text-color-primary outline-hidden focus-visible:underline"
          >
            Dismiss · Esc
          </button>
        </PopoverContent>
      )}
    </Popover>
  );
}
