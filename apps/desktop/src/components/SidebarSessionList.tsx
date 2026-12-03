import { useId, type MouseEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { SidebarSessionFamily } from "../lib/session-collaboration-sidebar";
import { RECENT_SESSIONS_INITIAL_COUNT } from "../lib/sidebar-recent-sessions";
import { IconArrowUpDown, IconChevronDown } from "./icons";
import { Button, TooltipButton } from "./ui";

export type SidebarSessionGroup = {
  id: string;
  label: string;
  families: SidebarSessionFamily[];
  hidden: number;
};

export function SidebarSessionList({
  groups, collapsed, onToggle, onLoadMore, onScroll, sortOpen, onOpenSort, renderRows,
}: {
  groups: SidebarSessionGroup[];
  collapsed: Record<string, boolean>;
  onToggle: (id: string) => void;
  onLoadMore: () => void;
  onScroll: () => void;
  sortOpen: boolean;
  onOpenSort: (event: MouseEvent<HTMLButtonElement>) => void;
  renderRows: (families: SidebarSessionFamily[]) => ReactNode;
}) {
  const { t } = useTranslation();
  const listId = useId();
  return (
    <section className="sidebar-status-sessions" aria-label={t("nav.recentSessions")}>
      <div className="sidebar-status-groups" onScroll={onScroll}>
        {groups.map((group, index) => <section key={group.id} data-sidebar-session-section={group.id} aria-labelledby={`${listId}-${index}-heading`}>
          <div className="sidebar-list-toolbar sidebar-status-heading">
            <Button type="button" variant="ghost" className="sidebar-status-toggle" id={`${listId}-${index}-heading`}
              aria-expanded={!collapsed[group.id]} aria-controls={`${listId}-${index}-rows`}
              onClick={() => onToggle(group.id)}>
              <span className="sidebar-list-label">{group.label}</span>
              <IconChevronDown size={12} aria-hidden="true" />
            </Button>
            {index === 0 && <div className="sidebar-toolbar-actions">
              <TooltipButton type="button" className={`sidebar-toolbar-button ${sortOpen ? "active" : ""}`}
                data-action="session-sort" ariaLabel={t("nav.sortSessions")} tooltip={t("nav.sortSessions")}
                aria-haspopup="menu" aria-expanded={sortOpen} onClick={onOpenSort}>
                <IconArrowUpDown size={14} />
              </TooltipButton>
            </div>}
          </div>
          {!collapsed[group.id] && <div id={`${listId}-${index}-rows`} className="sidebar-session-group-body">
            {renderRows(group.families)}
            {group.hidden > 0 && <Button type="button" variant="ghost" className="sidebar-load-more" onClick={onLoadMore}>
              {t("nav.loadMoreCount", { count: Math.min(group.hidden, RECENT_SESSIONS_INITIAL_COUNT) })}
            </Button>}
          </div>}
        </section>)}
      </div>
    </section>
  );
}
