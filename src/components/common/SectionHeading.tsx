export default function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-xl font-semibold text-color-text">{title}</h2>
      {subtitle && <p className="text-sm text-color-secondary">{subtitle}</p>}
    </div>
  );
}
