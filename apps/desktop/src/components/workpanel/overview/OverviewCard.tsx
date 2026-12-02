import { useId, useState, type ReactNode } from "react";
import { Button, Panel } from "../../ui";
import { IconChevronDown } from "../../icons";

export function OverviewCard({ id, title, children, className = "" }: {
  id: "context" | "usage" | "environment";
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const bodyId = useId();
  const key = `pi.desktop.overview.${id}.collapsed`;
  const [collapsed, setCollapsed] = useState(() => {
    try { return globalThis.localStorage?.getItem(key) === "true"; }
    catch { return false; } // Blocked preferences leave the card expanded.
  });
  return <section aria-label={title}>
    <Panel className={`overview-card ${className}`}>
      <h2><Button variant="ghost" className="overview-card-toggle" aria-expanded={!collapsed} aria-controls={bodyId}
        onClick={() => {
          const next = !collapsed;
          setCollapsed(next);
          try { globalThis.localStorage?.setItem(key, String(next)); }
          catch { /* Best-effort display preference; the current view still updates. */ }
        }}>{title}<IconChevronDown size={14} aria-hidden /></Button></h2>
      <div id={bodyId} className="overview-card-body" hidden={collapsed}>{children}</div>
    </Panel>
  </section>;
}
