import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
// Date-range imports retained for future use:
// import DateRangeFilter, { rangeLabel } from "@/features/mailbox/components/DateRangeFilter";
// import type { MailRange } from "@/types/mailbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatusBadge from "@/components/common/StatusBadge";
import { filterOptions } from "../filters";
import type { DashboardFilters } from "@/types/dashboard";

interface Props {
  filters: DashboardFilters;
  onFilterChange: (patch: Partial<DashboardFilters>) => void;
  onRefresh: () => void;
  onExport: () => void;
  status: "idle" | "loading" | "refreshing" | "error";
}

// const presets = filterOptions.range.options.filter((o) => o.value !== "custom");

export default function DashboardHeader({ filters, onFilterChange, onRefresh, onExport, status }: Props) {
  const busy = status === "loading" || status === "refreshing";
  // const selectedRange = rangeLabel(filters.range, filters.from, filters.to, presets);
  const selectedRange = filterOptions.range.options.find((option) => option.value === filters.range)?.label ?? "Latest";
  return (
    <header className="flex flex-col gap-space-16">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs font-semibold tracking-wide text-color-secondary">WORKSPACE / OVERVIEW</p>
        <StatusBadge status={status} />
      </div>
      <div className="flex flex-col gap-space-16">
        <div className="flex min-w-0 flex-col gap-space-8">
          <h1 className="text-3xl font-semibold text-color-text">Agent Performance</h1>
          <p className="text-sm text-color-secondary">
            Understand how AI classifies email, investigates payments, and prepares replies.
          </p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3 border-y border-color-border py-4">
          <div role="group" aria-label={`Report and export range: ${selectedRange}`} className="flex min-w-0 max-w-full flex-col gap-2">
            <p className="text-xs font-medium text-color-secondary">Range</p>
            <div className="flex min-w-0 items-center gap-2">
              <div className="min-w-0 flex-1 sm:w-52 sm:flex-none [&>button]:h-10 [&>button]:rounded-md [&>button>span]:min-w-0 [&>button>span]:truncate [&>button>svg]:shrink-0">
                {/* Date-range picker retained for future use:
                <DateRangeFilter
                  presets={presets}
                  range={filters.range as MailRange}
                  from={filters.from}
                  to={filters.to}
                  onChange={(v) => onFilterChange({ range: v.range, ...(v.from ? { from: v.from } : {}), ...(v.to ? { to: v.to } : {}) })}
                />
                */}
                <Select value={filters.range} onValueChange={(range) => onFilterChange({ range })}>
                  <SelectTrigger aria-label="Range" className="h-10 rounded-md border-color-border bg-color-surface text-xs text-color-text shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.range.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                onClick={onExport}
                aria-label={`Export for ${selectedRange}`}
                title={`Export for ${selectedRange}`}
                className="h-10 shrink-0 rounded-md bg-color-primary px-3 text-xs font-medium text-color-surface shadow-none hover:bg-color-primary/90"
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={onRefresh}
            disabled={busy}
            title="Refresh"
            className="inline-flex h-10 items-center gap-space-8 rounded-md border border-color-border bg-color-surface px-3 text-xs font-medium text-color-text shadow-none transition-colors hover:bg-color-background disabled:opacity-70 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
