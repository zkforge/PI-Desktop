import { navigatePickerRows } from "./menu-keyboard";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { IconChevronRight } from "../../../components/icons";

/** A child surface stays inside its parent menu's dismissal boundary. */
export function ComposerSideMenu({ label, value, children, wide = false, open, setOpen }: { label: string; value?: string; children: ReactNode; wide?: boolean; open: boolean; setOpen: (open: boolean) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      if (!trigger.current || !panel.current) return;
      const rect = trigger.current.getBoundingClientRect();
      const bounds = panel.current.getBoundingClientRect();
      const origin = panel.current.offsetParent?.getBoundingClientRect() ?? { top: 0, left: 0 };
      setPosition({ top: Math.max(8, Math.min(rect.bottom - bounds.height, window.innerHeight - bounds.height - 8)) - origin.top,
        left: (rect.right + bounds.width + 8 <= window.innerWidth ? rect.right + 6 : Math.max(8, rect.left - bounds.width - 6)) - origin.left });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, children]);
  return <div className="composer-side-owner" onMouseEnter={() => setOpen(true)} onMouseLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setOpen(false); }}
    onKeyDown={event => {
      if (event.target instanceof HTMLInputElement) return;
      if ((event.target as HTMLElement).closest(".composer-side-menu")) navigatePickerRows(event);
      if (event.key === "ArrowRight" && event.target === trigger.current) { event.preventDefault(); event.stopPropagation(); setOpen(true); requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('input, button')?.focus()); }
      if (event.key === "ArrowLeft" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); trigger.current?.focus(); }
    }}>
    <button ref={trigger} type="button" role="menuitem" aria-haspopup="menu" aria-expanded={open}
      className={`composer-plus-item${open ? " is-submenu-open" : ""}`} onClick={() => { setOpen(!open); if (!open) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('input, button')?.focus()); }}><span className="flex-1 text-left">{label}</span><span className="composer-side-value">{value}</span><IconChevronRight size={14} /></button>
    {open && <div ref={panel} className={`composer-side-menu ${wide ? "is-wide" : ""}`} role="menu" aria-label={label} style={position}>{children}</div>}
  </div>;
}
