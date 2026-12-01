import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import logo from "@/assets/mailops-mail-symbol.png.asset.json";
import NavigationItem from "./NavigationItem";
import NavigationFlyout from "./NavigationFlyout";
import { childHref, flattenLeaves, navigation, sectionHref, type NavSection } from "./NavigationConfig";

const CLOSE_DELAY = 200;
// Rail geometry: 20px top padding + 36px logo + 8 gap + 20 spacer + 8 gap = 92; each item 60 + 8 gap.
const itemTop = (index: number) => 92 + index * 68;

export default function GlobalNavigation() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [, activeSectionId = "", activeSlug = null] = pathname.split("/");

  const [openId, setOpenId] = useState<NavSection["id"] | null>(null);
  const [tooltipId, setTooltipId] = useState<NavSection["id"] | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const close = useCallback(() => {
    cancelClose();
    setOpenId(null);
    setTooltipId(null);
  }, [cancelClose]);
  const scheduleClose = useCallback(() => {
    cancelClose();
    timer.current = setTimeout(close, CLOSE_DELAY);
  }, [cancelClose, close]);

  const hoverSection = (s: NavSection) => {
    cancelClose();
    if (s.children) {
      setOpenId(s.id);
      setTooltipId(null);
    } else {
      setOpenId(null);
      setTooltipId(s.id);
    }
  };
  const activateSection = (s: NavSection) => {
    if (s.children) {
      cancelClose();
      setTooltipId(null);
      setOpenId(s.id);
      // Clicking a section opens its first page (first leaf, at any nesting depth).
      void navigate({ to: sectionHref(s) });
    } else {
      close();
      void navigate({ to: sectionHref(s) });
    }
  };

  // Escape, 1–4 shortcuts, section shortcuts, outside click/tap.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return close();
      const open = navigation.find((s) => s.id === openId);
      if (open?.children && /^[1-9]$/.test(e.key)) {
        const child = flattenLeaves(open.children)[Number(e.key) - 1];
        if (child) {
          close();
          void navigate({ to: childHref(open.id, child.slug) });
        }
        return;
      }
      const sc = navigation.find((s) => s.shortcut?.toLowerCase() === e.key.toLowerCase());
      if (sc) {
        close();
        void navigate({ to: sectionHref(sc) });
      }
    };
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [openId, close, navigate]);

  useEffect(() => cancelClose, [cancelClose]);

  const openIndex = navigation.findIndex((s) => s.id === openId);
  const openSection = navigation[openIndex];
  const tipIndex = navigation.findIndex((s) => s.id === tooltipId);
  const tipSection = navigation[tipIndex];

  return (
    <nav
      ref={navRef}
      aria-label="Global"
      onPointerLeave={(e) => e.pointerType === "mouse" && scheduleClose()}
      onPointerEnter={cancelClose}
      className="fixed inset-y-0 left-0 z-40 w-[72px]"
    >
      <div className="flex h-full w-[72px] flex-col items-center gap-space-8 border-r border-color-border bg-color-surface px-space-8 pt-5">
        <div className="relative h-9 w-9 overflow-hidden rounded-[10px] bg-color-primary">
          <img className="absolute top-[7px] left-[7px] h-[22px] w-[22px]" src={logo.url} alt="MailOps" />
        </div>
        <div className="h-5 w-px" />
        {navigation.map((s) => (
          <NavigationItem
            key={s.id}
            section={s}
            active={activeSectionId === s.id}
            expanded={openId === s.id}
            onHover={() => hoverSection(s)}
            onActivate={() => activateSection(s)}
          />
        ))}
      </div>

      {openSection && (
        <NavigationFlyout
          section={openSection}
          top={itemTop(openIndex)}
          activeSlug={activeSectionId === openSection.id ? activeSlug : null}
          onSelect={close}
          onPointerEnter={cancelClose}
          onPointerLeave={scheduleClose}
        />
      )}

      {tipSection && (
        <div
          role="tooltip"
          style={{ top: itemTop(tipIndex) }}
          className="pointer-events-none absolute left-[80px] w-max rounded-[10px] bg-color-text px-3 py-space-8 animate-in fade-in-0 duration-150"
        >
          <p className="whitespace-pre text-xs font-medium leading-normal text-color-surface">
            {tipSection.label}
            {tipSection.shortcut ? `  ·  ${tipSection.shortcut}` : ""}
          </p>
        </div>
      )}
    </nav>
  );
}
