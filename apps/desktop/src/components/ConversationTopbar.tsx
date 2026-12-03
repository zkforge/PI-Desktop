import { useRef, useState } from "react";
import { MAX_SESSION_TITLE_LENGTH } from "@pi-desktop/shared";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import { isRemoteSession } from "../lib/remote-session-safety";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../stores/app-store";
import {
  scheduledReturnFor,
  scheduledReturnUsesHistory,
} from "../features/scheduled/scheduled-return";
import {
  IconChevronLeft,
  IconChevronDown,
  IconSidebar,
} from "./icons";
import { Button, Input, TooltipButton } from "./ui";

export function ConversationTopbar({
  sidebarCollapsed,
  onToggleSidebar,
}: {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}) {
  const { t } = useTranslation();
  const activeSessionId = useAppStore((s) => s.activeSessionId);
  const sessions = useAppStore((s) => s.sessions);
  const navStack = useAppStore((s) => s.navStack);
  const navIndex = useAppStore((s) => s.navIndex);
  const navBack = useAppStore((s) => s.navBack);
  const setPage = useAppStore((s) => s.setPage);
  const activeSession = sessions.find((session) => session.id === activeSessionId);
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const saving = useRef(false);
  const { contextMenu, openContextMenu, closeContextMenu } = useContextMenu();
  const canRename = activeSession && activeSession.source !== "pi-native" && !isRemoteSession(activeSession);
  const beginRename = () => {
    closeContextMenu();
    if (canRename) setEditing({ id: activeSession.id, title: activeSession.title });
  };
  const saveTitle = async () => {
    if (!editing || saving.current) return;
    const title = editing.title.trim();
    if (!title) { setEditing(null); return; }
    saving.current = true;
    setEditing(null);
    try {
      await useAppStore.getState().renameSession(editing.id, title);
    } catch (error) {
      useAppStore.getState().showToast(error instanceof Error ? error.message : String(error), { variant: "error" });
    } finally { saving.current = false; }
  };


  /*
   * A scheduled run's conversation is read from the Scheduled route, and the
   * session list keeps automation transcripts out, so this row is the way
   * back. The remembered origin is what restores the task and run exactly.
   */
  const scheduledSession = activeSession?.scheduledRun === true ? activeSession : null;
  const scheduledReturn = scheduledSession ? scheduledReturnFor(scheduledSession.id) : null;
  const backAction = t("nav.backToScheduledAction");
  const backTooltip = scheduledReturn
    ? t("nav.backToScheduledTask", { title: scheduledReturn.taskTitle })
    : backAction;
  const goBackToScheduled = () => {
    /* History first: it re-enters the route with the reader's own stack. */
    if (scheduledReturnUsesHistory(navStack, navIndex)) navBack();
    else setPage("scheduled");
  };

  return (
    <div
      className={`conversation-topbar${sidebarCollapsed ? " ct-collapsed" : ""}`}
      role="toolbar"
      aria-label={t("nav.conversation")}
    >


      <span className="new-session-header-label">{t("chat.newSessionTitle")}</span>
      <div className="conversation-title">
        {editing && editing.id === activeSessionId ? <Input
          autoFocus value={editing.title} maxLength={MAX_SESSION_TITLE_LENGTH}
          aria-label={t("session.renameLabel")}
          onFocus={event => event.currentTarget.select()}
          onChange={event => setEditing({ ...editing, title: event.target.value })}
          onBlur={() => void saveTitle()}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") { event.preventDefault(); void saveTitle(); }
            if (event.key === "Escape") { event.preventDefault(); setEditing(null); }
          }} /> : activeSession ? <Button variant="ghost" className="conversation-title-button"
            aria-haspopup={canRename ? "menu" : undefined} onDoubleClick={beginRename}
            onClick={event => {
              if (!canRename) return;
              openContextMenu(event, { label: activeSession.title, anchor: "bottom-end", items: [
                { id: "rename-session", label: t("session.renameTitle"), onSelect: beginRename },
              ] });
            }}>
            <span>{activeSession.title || t("chat.untitledTask")}</span>
            {canRename && <IconChevronDown size={14} aria-hidden />}
          </Button> : null}
      </div>
      <ContextMenu state={contextMenu} onClose={closeContextMenu} />
      <div className="ct-right">
        <div className="ct-actions">
        <div className="ct-lead" aria-hidden={!sidebarCollapsed}>
          <TooltipButton
            type="button"
            className="ct-icon-btn"
            tooltip={t("nav.toggleSidebar")}
            ariaLabel={t("nav.toggleSidebar")}
            tabIndex={sidebarCollapsed ? undefined : -1}
            onClick={onToggleSidebar}
          >
            <IconSidebar size={15} />
          </TooltipButton>
        </div>
        {scheduledSession ? (
          <button
            type="button"
            className="ct-back"
            data-nav="back-to-scheduled"
            aria-label={backAction}
            title={backTooltip}
            onClick={goBackToScheduled}
          >
            <IconChevronLeft size={13} aria-hidden />
            <span className="ct-back-label">{t("nav.backToScheduled")}</span>
          </button>
        ) : null}

        </div>
      </div>
    </div>
  );
}
