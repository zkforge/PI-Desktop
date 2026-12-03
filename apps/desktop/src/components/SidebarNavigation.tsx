import { sidebarModuleVisible } from "@pi-desktop/shared";
import { useTranslation } from "react-i18next";
import { usePluginBrowseState } from "../features/plugins/browse-state";
import {
  SidebarPluginEntries,
  useHasSidebarPluginEntries,
} from "../features/plugin-pages/SidebarPluginEntries";
import { useAppStore } from "../stores/app-store";
import { IconSearch, IconSettings } from "./icons";
import { SidebarNavIcon } from "./sidebar/NavIcon";
import { Button, cx } from "./ui";

/**
 * The sidebar's primary destinations, above the session lists: start a new
 * task, search, the Scheduled page, the plugin marketplace, then plugin pages.
 * Labelled rows rather than footer icons, so each destination reads without
 * a tooltip.
 */
export function SidebarPrimaryNav({
  onNewTask,
  onSearch,
  onBeforeNavigate,
}: {
  onNewTask: () => void;
  onSearch: () => void;
  /** Dismiss sidebar-owned menus before the destination changes. */
  onBeforeNavigate?: () => void;
}) {
  const { t } = useTranslation();
  const page = useAppStore((s) => s.page);
  const setPage = useAppStore((s) => s.setPage);
  const navBack = useAppStore((s) => s.navBack);
  const canNavBack = useAppStore((s) => s.canNavBack);
  const scheduledTasksEnabled = useAppStore(
    (s) => s.settings?.scheduledTasksEnabled !== false,
  );
  const modules = useAppStore((s) => s.settings?.sidebarModules);
  const showNewTask = sidebarModuleVisible(modules, "newTask");
  const showScheduled =
    scheduledTasksEnabled && sidebarModuleVisible(modules, "scheduled");
  const showPluginMarket = sidebarModuleVisible(modules, "pluginMarket");
  const showPluginEntries = useHasSidebarPluginEntries();
  const openPluginMarket = () => {
    usePluginBrowseState.getState().setTab("market");
    setPage("plugins");
  };

  // Search remains available even when optional destinations are hidden.

  return (
    <nav className="sidebar-primary-nav" aria-label={t("nav.primary")}>
      {showNewTask && (
        <button
          type="button"
          className="sidebar-primary-item"
          data-nav="new-task"
          onClick={() => {
            onBeforeNavigate?.();
            onNewTask();
          }}
        >
          <SidebarNavIcon kind="new" />
          <span className="sidebar-primary-label">{t("nav.newShort")}</span>
        </button>
      )}
      <Button variant="ghost" className="sidebar-primary-item sidebar-search-item" data-nav="search"
        aria-haspopup="dialog" onClick={() => { onBeforeNavigate?.(); onSearch(); }}>
        <IconSearch size={16} className="sidebar-nav-icon" aria-hidden />
        <span className="sidebar-primary-label">{t("nav.search")}</span>
      </Button>
      {showScheduled && (
        <button
          type="button"
          className={cx("sidebar-primary-item", page === "scheduled" && "active")}
          data-nav="scheduled"
          aria-current={page === "scheduled" ? "page" : undefined}
          onClick={() => {
            onBeforeNavigate?.();
            setPage("scheduled");
          }}
        >
          <SidebarNavIcon kind="scheduled" />
          <span className="sidebar-primary-label">{t("nav.scheduledShort")}</span>
        </button>
      )}
      {showPluginMarket && (
        <button
          type="button"
          className={cx("sidebar-primary-item", page === "plugins" && "active")}
          data-nav="plugins"
          aria-current={page === "plugins" ? "page" : undefined}
          onClick={() => {
            onBeforeNavigate?.();
            // A second activation returns to where the user came from.
            if (page === "plugins") {
              if (canNavBack()) navBack();
              else setPage("chat");
              return;
            }
            openPluginMarket();
          }}
        >
          <SidebarNavIcon kind="plugins" />
          <span className="sidebar-primary-label">{t("nav.pluginsShort")}</span>
        </button>
      )}
      {showPluginEntries && <SidebarPluginEntries onBeforeNavigate={onBeforeNavigate} />}
    </nav>
  );
}

/** Full-width settings destination at the bottom of the sidebar. */
export function SidebarFooter() {
  const { t } = useTranslation();
  const settingsOpen = useAppStore((s) => s.settingsOpen);
  const openSettings = useAppStore((s) => s.openSettings);
  return (
    <div className="sidebar-footer no-drag">
      <Button type="button" variant="ghost" className={cx("footer-settings", settingsOpen && "active")}
        data-nav="settings" aria-haspopup="dialog" aria-expanded={settingsOpen} onClick={() => openSettings()}>
        <IconSettings size={15} aria-hidden />
        <span>{t("nav.settings")}</span>
      </Button>
    </div>
  );
}
