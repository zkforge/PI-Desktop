import { workPanelViews } from "@pi-desktop/shared";
import type { RefObject, KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { IconFolder, IconListChecks } from "../../icons";
import { useAppStore } from "../../../stores/app-store";
import { FILE_MANAGER_PLUGIN_TAB, pluginWorkPanelTab } from "../../../lib/work-panel-tabs";

export function OverviewTabs({ overviewRef }: { overviewRef: RefObject<HTMLButtonElement | null> }) {
  const { t } = useTranslation();
  const filesTab = pluginWorkPanelTab(FILE_MANAGER_PLUGIN_TAB.pluginId, FILE_MANAGER_PLUGIN_TAB.viewId);
  const active = useAppStore(s => s.activeWorkPanelTabId);
  const isOverview = useAppStore(s => !s.activeWorkPanelTabId || s.workPanelTabs.find(tab => tab.id === s.activeWorkPanelTabId)?.kind === "new");
  const views = useAppStore(s => s.pluginViews);
  const filesAvailable = workPanelViews(views).some(view => view.pluginId === FILE_MANAGER_PLUGIN_TAB.pluginId && view.viewId === FILE_MANAGER_PLUGIN_TAB.viewId);
  const open = useAppStore(s => s.openWorkPanelTab);
  const navigate = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const rows = [...(event.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [])];
    const index = rows.indexOf(event.currentTarget);
    const next = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 : (index + (event.key === "ArrowLeft" ? rows.length - 1 : 1)) % rows.length;
    rows[next]?.click(); rows[next]?.focus();
  };
  return <>
    <button onKeyDown={navigate} type="button" className="overview-tab" role="tab" ref={overviewRef} id="work-panel-tab-session-overview" aria-controls="work-panel-surface-session-overview" tabIndex={isOverview ? 0 : -1} aria-selected={isOverview}
      aria-label={t("chat.contextCard.title")} title={t("chat.contextCard.title")}
      onClick={() => open({ id: "session-overview", kind: "new" })}><IconListChecks size={16} /></button>
    <button onKeyDown={navigate} type="button" className="overview-tab" role="tab" id={`work-panel-tab-${filesTab.id}`} aria-controls={`work-panel-surface-${filesTab.id}`} tabIndex={active === filesTab.id ? 0 : -1} aria-selected={active === filesTab.id}
      disabled={!filesAvailable} aria-label={t("panel.tabs.file")} title={t("panel.tabs.file")}
      onClick={() => open(filesTab)}><IconFolder size={16} /></button>
  </>;
}
