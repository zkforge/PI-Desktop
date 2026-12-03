/** Stroke artwork adapted from zkforge/dsh-claude-desktop-theme (MIT).
 * See LICENSE in this directory. The marketplace uses an apps grid. */
export function SidebarNavIcon({ kind }: { kind: "new" | "scheduled" | "plugins" }) {
  return (
    <svg className="sidebar-nav-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {kind === "new" ? <>
        <circle className="icon-disc" cx="12" cy="12" r="12" fill="currentColor" fillOpacity="0.09" />
        <path d="M12 7V17M7 12H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </> : kind === "scheduled" ? (
        <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path className="routine-long-hand" d="M12 12V7.4" />
          <path d="M12 12L14.8 13.75" />
        </g>
      ) : (
        <g className="customize-case" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </g>
      )}
    </svg>
  );
}

export function SidebarMoreIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
  </svg>;
}
