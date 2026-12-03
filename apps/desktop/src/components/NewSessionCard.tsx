import { HomeProjectSwitcher } from "./HomeProjectSwitcher";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../stores/app-store";
import { listSwitcherProjects, normalizeProjectPath } from "../lib/sidebar-preferences";
import { headAsk } from "../lib/pending-asks";
import { headPermission } from "../lib/pending-permissions";
import { ClaudeCompanion } from "../features/chat/companion/ClaudeCompanion";
import { Button, Panel, TooltipButton } from "./ui";
import { IconCheck, IconFolder, IconX } from "./icons";

export function NewSessionCard() {
  const { t } = useTranslation();
  const openProjectPaths = useAppStore(state => state.openProjectPaths);
  const openProjects = useAppStore(state => state.openProjects);
  const workspace = useAppStore(state => state.workspace);
  const projectMeta = useAppStore(state => state.projectMeta);
  const projectSort = useAppStore(state => state.projectSort);
  const activeSessionId = useAppStore(state => state.activeSessionId);
  const sessions = useAppStore(state => state.sessions);
  const asks = useAppStore(state => state.pendingAsks);
  const permissions = useAppStore(state => state.pendingPermissions);
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const active = sessions.find(session => session.id === activeSessionId);
  const selected = normalizeProjectPath(active ? active.projectPath : workspace?.path);
  const projects = listSwitcherProjects({ openProjectPaths, openProjects, workspace, projectMeta, projectSort })
    .filter(project => !openProjects.find(item => item.path === project.path)?.remote)
    .sort((a, b) => Number(b.key === selected) - Number(a.key === selected))
    .slice(0, 3);
  const waiting = sessions.flatMap(session => {
    if (session.id === activeSessionId) return [];
    const request = headAsk(asks, session.id) ?? headPermission(permissions, session.id);
    return request && !dismissed.includes(request.requestId) ? [{ session, request }] : [];
  }).slice(0, 3);
  const choose = async (path?: string) => {
    if (busy || (path && normalizeProjectPath(path) === selected)) return;
    setBusy(true);
    const store = useAppStore.getState();
    try {
      if (path) await store.newSession({ projectPath: path });
      else {
        const previous = normalizeProjectPath(store.workspace?.path);
        await store.openProject();
        const next = useAppStore.getState().workspace?.path;
        if (next && normalizeProjectPath(next) !== previous) await store.newSession({ projectPath: next });
      }
    } catch (error) {
      store.showToast(error instanceof Error ? error.message : String(error), { variant: "error" });
    } finally { setBusy(false); }
  };
  return <div className="new-session-center">
    <div className="new-session-project-seat">
      <div className="new-session-pet"><ClaudeCompanion /></div>
      <Panel className="new-session-project-card">
        {projects.map(project => <Button key={project.key} variant="ghost" className="new-session-project-row"
          disabled={busy} aria-pressed={project.key === selected} onClick={() => void choose(project.path)}>
          <IconFolder size={16} /><span>{project.name}</span>
          {project.key === selected && <IconCheck size={16} />}
        </Button>)}
        <div className="new-session-environment"><HomeProjectSwitcher environment name={projects.find(project => project.key === selected)?.name ?? t("project.noProject")} path={selected} temporary={!selected} /></div>
      </Panel>
    </div>
    {waiting.map(({ session, request }) => <Panel className="new-session-waiting" key={request.requestId}>
      <Button variant="ghost" className="new-session-waiting-link" onClick={() => {
        void useAppStore.getState().selectSession(session.id).catch(error => useAppStore.getState().showToast(String(error), { variant: "error" }));
      }}>
        <span className="new-session-waiting-status">{t("chat.newSessionWaiting")}</span>
        <span className="new-session-waiting-title">{session.title}</span>
        <span className="new-session-waiting-note">{t(headAsk(asks, session.id) ? "chat.newSessionQuestion" : "chat.newSessionPermission")}</span>
      </Button>
      <TooltipButton className="new-session-waiting-dismiss" tooltip={t("chat.newSessionDismiss")}
        onClick={() => setDismissed(current => [...current, request.requestId])}><IconX size={14} /></TooltipButton>
    </Panel>)}
  </div>;
}
