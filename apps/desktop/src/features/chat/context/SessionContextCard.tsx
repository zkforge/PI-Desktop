import { useLayoutEffect, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SessionSummary } from "@pi-desktop/shared";
import { IconDiff, IconListChecks, IconPlug, IconFolder, IconMonitor, IconBranch, IconLayers } from "../../../components/icons";
import { useSessionInfo } from "../../../components/workpanel/overview/session-info-store";
import { OverviewCard } from "../../../components/workpanel/overview/OverviewCard";
import { TooltipButton } from "../../../components/ui";
import { useTranscriptView } from "../../../hooks/use-transcript-view";
import { reviewFilePathLabel } from "../../../lib/review-history";
import { requestReviewFocus } from "../../../lib/review-focus-request";
import { toolWorkPanelTab } from "../../../lib/work-panel-tabs";
import { runContextCardAction, type ContextCardGroup } from "../../../plugins/context-cards/api";
import { useAppStore } from "../../../stores/app-store";
import { ContextReadError } from "./ContextDialog";
import { ContextGroup, type Group } from "./ContextGroup";
import { ContextGroupDialog } from "./ContextGroupDialog";
import { DelegateGroup } from "./DelegateGroup";
import { supportsSessionContext, useSessionContext } from "./use-session-context";
import "../../../styles/session-context.css";

const eligibleSession = (state: ReturnType<typeof useAppStore.getState>) =>
  (!state.selectingSessionId || state.selectingSessionId === state.activeSessionId)
    ? state.sessions.find(item => item.id === state.activeSessionId) : undefined;

export function SessionContextToggle({ beforeToggle }: { beforeToggle?: () => void }) {
  const { t } = useTranslation();
  const open = useSessionInfo(state => state.open);
  const toggle = useSessionInfo(state => state.toggle);
  return <TooltipButton className="app-work-panel-toggle app-session-info-toggle no-drag" tooltip={t("chat.contextCard.title")}
    aria-pressed={open} aria-controls="session-info-cards" onClick={() => { beforeToggle?.(); toggle(); }}><IconListChecks size={15} /></TooltipButton>;
}

export function SessionContextCard({ session }: { session: SessionSummary }) {
  const visible = true;
  const { t } = useTranslation();
  const [list, setList] = useState<string | null>(null);
  const { messages } = useTranscriptView(session.id);
  const running = useAppStore(state => !!state.runningSessions[session.id]);
  const { git, files, contributed, grantsCurrent, delegates, ready, failed, retry } = useSessionContext(session, messages, running, visible);
  const mounted = useRef(false);
  useLayoutEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const active = () => {
    const owner = eligibleSession(useAppStore.getState());
    return mounted.current && supportsSessionContext(owner) && owner.id === session.id;
  };
  const showPanel = (action: () => void) => {
    if (!active()) return;
    setList(null);
    action();
  };
  const openList = (key: string) => { if (active()) setList(key); };
  const openReview = (snapshotIds?: string[]) => {
    if (!active()) return;
    setList(null);
    if (snapshotIds) requestReviewFocus(snapshotIds, { sessionId: session.id, expand: true });
    useAppStore.getState().openWorkPanelTabForSession(session.id, toolWorkPanelTab("review"));
  };

  // Only the currently displayed host generation can run its item/group action.
  const actions = useRef(new WeakMap<ContextCardGroup, "pending" | "failed">());
  const displayed = useRef(contributed);
  useLayoutEffect(() => { displayed.current = visible && grantsCurrent ? contributed : undefined; }, [visible, grantsCurrent, contributed]);
  const [, repaintActions] = useReducer((value: number) => value + 1, 0);
  const run = async (group: ContextCardGroup, item?: string) => {
    const current = () => active() && displayed.current?.includes(group);
    if (!current() || actions.current.has(group)) return;
    actions.current.set(group, "pending");
    repaintActions();
    try {
      await runContextCardAction(session.id, group, item);
      actions.current.delete(group);
    } catch {
      if (!current()) { actions.current.delete(group); return; }
      actions.current.set(group, "failed");
      useAppStore.getState().showToast(t("chat.contextCard.actionFailed"), { variant: "error" });
    } finally { if (current()) repaintActions(); }
  };


  const changes: Group | undefined = files?.files.length ? {
    id: "changes", title: t("chat.contextCard.changes"), icon: <IconDiff size={14} />,
    total: files.total, onMore: () => openReview(),
    rows: files.files.map(file => ({ id: file.id, title: reviewFilePathLabel(file.path), description: file.root,
      hint: [file.root, file.path].filter(Boolean).join(" · "),
      meta: <span className="diff-counts" aria-label={t("chat.reviewChangeCounts", file)}><span className="diff-count-add">+{file.additions}</span> <span className="diff-count-del">−{file.deletions}</span></span>,
      onSelect: () => openReview(file.snapshotIds) })),
  } : undefined;
  const contributedGroups: Group[] = [];
  for (const group of contributed ?? []) {
    if (!group.items.length || actions.current.get(group) === "failed") continue;
    const key = JSON.stringify([group.pluginId, group.id]);
    contributedGroups.push({ id: key, title: group.title, icon: <IconPlug size={14} />, source: group.pluginId,
      previewCount: group.previewCount, busy: !grantsCurrent || actions.current.get(group) === "pending",
      // A declared group action is the plugin's own complete destination, so
      // All goes there; groups without one keep the host's data-only list.
      ...(group.onAction
        ? { moreLabel: t("chat.contextCard.allAction"), onMore: () => void run(group) }
        : { onMore: () => openList(key) }),
      rows: group.items.map(item => ({ id: item.id, title: item.title, detail: item.detail,
        meta: item.status && (item.status === "idle" ? t("sessionCollaboration.statusIdle") : t(`chat.subagentStatus.${item.status}`)),
        onSelect: item.onSelect ? () => void run(group, item.id) : undefined })),
    });
  }

  const branch = git?.branch || (git?.head ? t("chat.contextCard.detached") : undefined);
  const empty = !changes && !delegates.length && !contributedGroups.length;
  const projectName = session.projectPath?.split(/[\\/]/).filter(Boolean).at(-1) ?? session.projectPath;
  return <><OverviewCard id="environment" title={t("chat.environmentTitle")} className="session-context-card">
    <div className="overview-environment-rows">
      {[
        ...(session.projectPath ? [{ icon: IconMonitor, value: projectName }, { icon: IconFolder, value: session.projectPath }] : []),
        ...(branch ? [{ icon: IconBranch, value: branch }] : []),
        { icon: IconLayers, value: session.worktree ? t("worktree.badge.title", { branch: session.worktree.branch }) : t("chat.overviewMainWorktree") },
      ].map(({ icon: Icon, value }, index) => <div className="overview-environment-row" key={index} title={value}>
        <Icon size={16} aria-hidden /><span>{value}</span>
      </div>)}
    </div>
    {changes && <ContextGroup group={changes} />}
    {delegates.length > 0 && <DelegateGroup delegates={delegates} visible={visible}
      onOpen={item => showPanel(() => useAppStore.getState().openSubagentTab(item.id, item.agent || undefined))} />}
    {contributedGroups.map(group => <ContextGroup key={group.id} group={group} />)}
    {failed && <ContextReadError onRetry={retry} />}
    {ready && empty && !branch && !failed && <p role="status" className="session-context-note">{t("chat.contextCard.empty")}</p>}
  </OverviewCard>
    {list !== null && <ContextGroupDialog group={contributedGroups.find(group => group.id === list)}
      sessionTitle={session.title} onClose={() => setList(null)} />}
  </>;
}
