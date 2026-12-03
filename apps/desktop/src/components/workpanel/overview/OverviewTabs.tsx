import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import { IconFolder } from "../../icons";
import { Button } from "../../ui";
import { useAppStore } from "../../../stores/app-store";

export function OverviewTabs({ overviewRef }: { overviewRef: RefObject<HTMLButtonElement | null> }) {
  const { t } = useTranslation();
  const active = useAppStore(state => state.workPanelTabs.find(tab => tab.id === state.activeWorkPanelTabId));
  const selected = !active || active.kind === "new" || active.resource === "pi.file-manager/manager";
  const open = useAppStore(state => state.openWorkPanelTab);
  return <Button variant="ghost" className="files-panel-title" role="tab" ref={overviewRef}
    id="work-panel-tab-files" aria-controls="work-panel-surface-files" aria-selected={selected}
    onClick={() => open({ id: "files-browser", kind: "new" })}>
    <IconFolder size={16} /><span>{t("panel.tabs.file")}</span>
  </Button>;
}
