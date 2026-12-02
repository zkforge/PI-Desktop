import { useState } from "react";
import { useAppStore } from "../../stores/app-store";
import { useTranslation } from "react-i18next";
import { IconChevronDown, IconFolder, IconFolderOpen } from "../icons";
import { TooltipButton } from "../ui";

export function ProjectsSectionLabel({ folded, onToggle }: { folded: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  return <button type="button" className="sidebar-projects-toggle sidebar-list-label" aria-expanded={!folded} onClick={onToggle}>
    {t("nav.projects")}<IconChevronDown size={12} className={folded ? "collapsed" : ""} aria-hidden />
  </button>;
}

export function ProjectFolderToggle({ expanded, label, controls, onToggle }: { expanded: boolean; label: string; controls: string; onToggle: () => void }) {
  return <TooltipButton className="project-folder-toggle" tooltip={label} ariaLabel={label} aria-expanded={expanded} aria-controls={controls} data-action="toggle-project-collapse" onClick={onToggle}>
    {expanded ? <IconFolderOpen size={16} /> : <IconFolder size={16} />}
  </TooltipButton>;
}

/** Section folding follows the sidebar's renderer-local preference lifetime. */
export function useProjectsFold() {
  const [folded, setFolded] = useState(() => {
    try { return localStorage.getItem("pi.desktop.projectsFolded") === "true"; } catch { return false; }
  });
  return [folded, () => {
    const next = !folded;
    try { localStorage.setItem("pi.desktop.projectsFolded", String(next)); setFolded(next); }
    catch (error) { useAppStore.getState().showToast(String(error), { variant: "error" }); }
  }] as const;
}
