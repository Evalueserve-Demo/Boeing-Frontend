import { memo, forwardRef } from "react";
import type { NavSection } from "./NavigationConfig";

interface NavigationItemProps {
  section: NavSection;
  active: boolean;
  expanded: boolean;
  onActivate: () => void;
  onHover: () => void;
}

/** One 56×60 button in the 72px rail. */
const NavigationItem = memo(
  forwardRef<HTMLButtonElement, NavigationItemProps>(function NavigationItem(
    { section, active, expanded, onActivate, onHover },
    ref,
  ) {
    const Icon = section.icon;
    const hasMenu = !!section.children;
    return (
      <button
        ref={ref}
        type="button"
        onPointerEnter={(e) => e.pointerType === "mouse" && onHover()}
        onClick={onActivate}
        aria-haspopup={hasMenu ? "menu" : undefined}
        aria-expanded={hasMenu ? expanded : undefined}
        aria-current={active ? "page" : undefined}
        className={`relative flex h-[60px] w-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] transition-colors duration-150 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary ${
          active ? "bg-color-bluetint" : expanded ? "bg-slate-50" : "hover:bg-slate-50"
        }`}
      >
        <Icon className={`h-6 w-6 ${active ? "text-color-primary" : "text-color-secondary"}`} strokeWidth={1.75} />
        <span className={`text-[10px] leading-normal ${active ? "text-color-primary" : "text-color-secondary"}`}>
          {section.label}
        </span>
        {active && <span className="absolute top-[18px] left-[-8px] h-6 w-0.5 rounded-[10px] bg-color-primary" />}
      </button>
    );
  }),
);

export default NavigationItem;
