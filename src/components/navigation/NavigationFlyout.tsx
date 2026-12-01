import { memo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { childHref, containsSlug, type NavChild, type NavSection } from "./NavigationConfig";

interface NavigationFlyoutProps {
  section: NavSection;
  top: number;
  activeSlug: string | null;
  onSelect: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

/** 220px floating submenu beside the rail. Overlays content, never pushes it. */
const NavigationFlyout = memo(function NavigationFlyout({
  section,
  top,
  activeSlug,
  onSelect,
  onPointerEnter,
  onPointerLeave,
}: NavigationFlyoutProps) {
  return (
    <div
      role="menu"
      aria-label={section.label}
      style={{ top }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={(e) => e.pointerType === "mouse" && onPointerLeave()}
      className="absolute left-[72px] z-30 flex w-[220px] flex-col items-start gap-space-8 rounded-[10px] border border-color-border bg-color-surface px-3 pt-space-16 pb-3 shadow-mailops-ai-elevation-floating-navigation animate-in fade-in-0 slide-in-from-left-1 duration-150"
    >
      <p className="text-xs font-semibold leading-normal text-color-text">{section.label}</p>
      {section.children?.map((child) => (
        <FlyoutNode
          key={child.slug}
          item={child}
          sectionId={section.id}
          depth={0}
          activeSlug={activeSlug}
          onSelect={onSelect}
        />
      ))}
      <p className="hidden whitespace-pre text-xs leading-normal text-color-secondary md:block">1–4 Select    Esc Close</p>
    </div>
  );
});

export default NavigationFlyout;

interface FlyoutNodeProps {
  item: NavChild;
  sectionId: string;
  depth: number;
  activeSlug: string | null;
  onSelect: () => void;
}

const rowBase =
  "flex h-10 items-center justify-between rounded-md border-2 border-transparent px-3 transition-colors duration-150 outline-hidden focus-visible:border-color-primary";

/** One menu row; renders itself again for nested children at any depth. */
function FlyoutNode({ item, sectionId, depth, activeSlug, onSelect }: FlyoutNodeProps) {
  const hasChildren = !!item.children?.length;
  const holdsActive = containsSlug(item, activeSlug);
  const [open, setOpen] = useState(holdsActive);
  const width = { width: 196 - depth * 12, marginLeft: depth * 12 };

  if (hasChildren) {
    return (
      <>
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          style={width}
          className={`${rowBase} cursor-pointer bg-color-surface hover:bg-slate-50`}
        >
          <span className={`flex items-center gap-1 text-xs font-medium leading-normal ${holdsActive ? "text-color-primary" : "text-color-text"}`}>
            <ChevronRight className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? "rotate-90" : ""}`} />
            {item.label}
          </span>
          {item.count && <span className="text-xs leading-normal text-color-secondary">{item.count}</span>}
        </button>
        {open &&
          item.children!.map((c) => (
            <FlyoutNode key={c.slug} item={c} sectionId={sectionId} depth={depth + 1} activeSlug={activeSlug} onSelect={onSelect} />
          ))}
      </>
    );
  }

  const active = item.slug === activeSlug;
  return (
    <Link
      to={childHref(sectionId, item.slug)}
      role="menuitem"
      onClick={onSelect}
      aria-current={active ? "page" : undefined}
      style={width}
      className={`${rowBase} ${active ? "bg-color-bluetint" : "bg-color-surface hover:bg-slate-50"}`}
    >
      <span className={`text-xs font-medium leading-normal ${active ? "text-color-primary" : "text-color-text"}`}>{item.label}</span>
      {item.count && (
        <span className={`text-xs leading-normal ${active ? "text-color-primary" : "text-color-secondary"}`}>{item.count}</span>
      )}
    </Link>
  );
}
