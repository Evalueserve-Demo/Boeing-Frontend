
/** Top bar shown on resolved views (Figma: Approved / Rejected). */
export default function AppHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-color-border bg-color-surface px-5">
      <p className="text-xl font-normal text-color-primary">Boeing Supplier Helpdesk</p>
      <div className="flex items-center gap-4 text-color-secondary">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-color-bluetint text-xs font-semibold text-color-primary">AJ</span>
      </div>
    </header>
  );
}
