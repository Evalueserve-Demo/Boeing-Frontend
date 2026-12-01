import type { DashboardFilters } from "@/types/dashboard";
import type { FilterOption } from "@/components/common/FilterDropdown";

type FilterKey = "range" | "mailbox" | "model" | "category";

export const filterOptions: Record<FilterKey, { label: string; options: FilterOption[] }> = {
  range: {
    label: "Range",
    options: [
      { value: "latest", label: "Latest" },
      { value: "all", label: "All" },
      /* Date-range options retained for future use:
      { value: "1h", label: "Last 1 hour" },
      { value: "1d", label: "Last 1 day" },
      { value: "1w", label: "Last 1 week" },
      { value: "1m", label: "Last 1 month" },
      { value: "custom", label: "Custom" },
      */
    ],
  },
  mailbox: {
    label: "Mailbox",
    options: [
      { value: "all", label: "All mailboxes" },
      { value: "ap", label: "Accounts payable" },
      { value: "suppliers", label: "Supplier support" },
    ],
  },
  model: {
    label: "Model version",
    options: [
      { value: "v2.4", label: "MailOps v2.4" },
      { value: "v2.3", label: "MailOps v2.3" },
    ],
  },
  category: {
    label: "Category",
    options: [
      { value: "all", label: "All categories" },
      { value: "payment-status", label: "Payment Status" },
      { value: "purchase-order", label: "Purchase Order" },
      { value: "other", label: "Other" },
    ],
  },
};

export const defaultFilters: DashboardFilters = { range: "latest", mailbox: "all", model: "v2.4", category: "all" };

/** Accept only known option values; anything else falls back to the default. */
export const parseFilters = (search: Record<string, unknown>): DashboardFilters => {
  const pick = (k: FilterKey): string => {
    const v = search[k];
    return typeof v === "string" && filterOptions[k].options.some((o) => o.value === v) ? v : defaultFilters[k];
  };
  /* Custom date parsing retained for future use:
  const date = (k: "from" | "to") => {
    const v = search[k];
    return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined;
  };
  */
  const base: DashboardFilters = { range: pick("range"), mailbox: pick("mailbox"), model: pick("model"), category: pick("category") };
  /*
  const from = date("from"), to = date("to");
  // Custom needs both dates; otherwise fall back to the default preset.
  if (base.range === "custom") return from && to ? { ...base, from, to } : { ...base, range: defaultFilters.range };
  */
  return base;
};
