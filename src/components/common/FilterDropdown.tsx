import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface FilterOption {
  value: string;
  label: string;
}
interface Props {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

/** Figma: Filterdropdown — labelled card wrapping a tinted select. */
export default function FilterDropdown({ label, value, options, onChange }: Props) {
  const id = `filter-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="flex min-w-0 flex-col gap-space-8 rounded-[10px] border border-color-border bg-color-surface p-3">
      <label htmlFor={id} className="text-xs font-medium text-color-secondary">
        {label}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id={id}
          className="h-10 rounded-md border-0 bg-color-bluetint px-3 text-xs font-medium text-color-primary shadow-none focus:ring-2 focus:ring-color-primary [&>svg]:text-color-primary [&>svg]:opacity-100"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} className="text-xs">
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
