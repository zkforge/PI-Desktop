import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { allowInsecureUserEndpoints } from "@pi-desktop/shared";
import { parseGitCloneUrl } from "../lib/git-clone-url";
import {
  listSwitcherProjects,
  normalizeProjectPath,
} from "../lib/sidebar-preferences";
import { useAppStore } from "../stores/app-store";
import {
  IconBranch,
  IconCheck,
  IconChevronLeft,
  IconChevronDown,
  IconFolder,
} from "./icons";
import { AnchoredMenu } from "./settings/AnchoredMenu";
import { cx, TooltipButton } from "./ui";
import { useRemoteProjects } from "../hooks/use-remote-projects";
import { remoteProjectKey, type RemoteProjectEntry } from "../lib/remote-project-catalog";
import { isRemoteSession } from "../lib/remote-session-safety";

type ProjectMenuEntry = {
  key: string;
  name: string;
  title: string;
  localPath?: string;
  remoteProject?: RemoteProjectEntry;
  /** The temporary group: a conversation that belongs to no project. */
  temporary?: true;
};

const TEMPORARY_KEY = "temporary";

/**
 * The empty home's project picker: the first chip in the status row. In a
 * project it is the project name; in a temporary conversation it is the scope
 * word ("temporarily"). Both menus list "Temporary chat" first so the next task
 * can leave or join a project from the same place (#2455).
 */
export function HomeProjectSwitcher({
  name,
  path,
  temporary = false,
  environment = false,
}: {
  name: string;
  path?: string | null;
  /** The trigger names the temporary scope rather than a project. */
  temporary?: boolean;
  environment?: boolean;
}) {
  const { t } = useTranslation();
  const openProjectPaths = useAppStore((state) => state.openProjectPaths);
  const openProjects = useAppStore((state) => state.openProjects);
  const workspace = useAppStore((state) => state.workspace);
  const projectMeta = useAppStore((state) => state.projectMeta);
  const projectSort = useAppStore((state) => state.projectSort);
  const activeProjectPath = useAppStore((state) => state.activeProjectPath);
  const activeSession = useAppStore((state) => state.sessions.find((session) => session.id === state.activeSessionId));
  const newSession = useAppStore((state) => state.newSession);
  const openProject = useAppStore((state) => state.openProject);
  const cloneProject = useAppStore((state) => state.cloneProject);
  const showToast = useAppStore((state) => state.showToast);
  const settings = useAppStore((state) => state.settings);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"list" | "clone">("list");
  const [cloneUrl, setCloneUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const remoteCatalog = useRemoteProjects(open && view === "list");

  const projects = useMemo(
    () =>
      listSwitcherProjects({
        openProjectPaths,
        openProjects,
        workspace,
        projectMeta,
        projectSort,
      }),
    [openProjectPaths, openProjects, workspace, projectMeta, projectSort],
  );
  const temporaryLabel = t("project.noFolder");
  const visible = useMemo(
    (): ProjectMenuEntry[] => [
      { key: TEMPORARY_KEY, name: temporaryLabel, title: t("project.noProjectHint"), temporary: true as const },
      ...projects.map((project) => ({ key: project.key, name: project.name,
        title: openProjects.find((item) => item.path === project.path)?.remote?.path
          ?? (workspace?.path === project.path ? workspace?.remote?.path : undefined)
          ?? project.path, localPath: project.path })),
      ...remoteCatalog.projects
        .map((project) => ({ key: `remote:${project.key}`, name: `${project.label} · ${project.hostLabel}`,
          title: `${project.label} · ${project.hostLabel}`, remoteProject: project })),
    ],
    [projects, remoteCatalog.projects, openProjects, workspace, temporaryLabel, t],
  );
  const activeKey = isRemoteSession(activeSession) && activeSession?.remoteHostKey && activeSession.remoteProjectId
    ? `remote:${remoteProjectKey(activeSession.remoteHostKey, activeSession.remoteProjectId)}`
    : normalizeProjectPath(activeProjectPath ?? path) || (temporary ? TEMPORARY_KEY : "");
  const cloneTarget = parseGitCloneUrl(cloneUrl, {
    allowInsecureHttp: allowInsecureUserEndpoints(settings),
  });

  const close = useCallback(() => {
    setOpen(false);
    setView("list");
    setCloneUrl("");
  }, []);

  const reportError = useCallback(
    (error: unknown) => {
      showToast(error instanceof Error ? error.message : String(error), {
        variant: "error",
      });
    },
    [showToast],
  );

  const selectProject = useCallback(
    async (nextPath: string) => {
      if (busy || busyRef.current) return;
      const nextKey = normalizeProjectPath(nextPath);
      close();
      if (!nextKey || nextKey === activeKey) return;
      busyRef.current = true;
      setBusy(true);
      try {
        await newSession({ projectPath: nextPath });
      } catch (error) {
        reportError(error);
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [activeKey, busy, close, newSession, reportError],
  );

  const selectTemporary = async () => {
    if (busy || busyRef.current) return;
    close();
    if (activeKey === TEMPORARY_KEY && activeSession) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await newSession({ projectPath: null });
    } catch (error) {
      reportError(error);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const selectMenuProject = async (project: ProjectMenuEntry) => {
    if (project.temporary) return selectTemporary();
    if (project.localPath) return selectProject(project.localPath);
    if (busy || busyRef.current || !project.remoteProject?.connected) return;
    busyRef.current = true; setBusy(true);
    try { await newSession({ remoteProject: project.remoteProject }); close(); }
    catch (error) { reportError(error); }
    finally { busyRef.current = false; setBusy(false); }
  };

  const startClone = useCallback(async () => {
    if (busy || busyRef.current || !cloneTarget) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const previous = normalizeProjectPath(
        useAppStore.getState().workspace?.path,
      );
      const workspace = await cloneProject(cloneTarget.url);
      if (!workspace?.path) return;
      close();
      const nextKey = normalizeProjectPath(workspace.path);
      if (nextKey && nextKey !== previous) {
        await newSession({ projectPath: workspace.path });
      }
    } catch (error) {
      reportError(error);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [busy, cloneProject, cloneTarget, close, newSession, reportError]);

  const pickFolder = useCallback(async () => {
    if (busy || busyRef.current) return;
    close();
    busyRef.current = true;
    setBusy(true);
    try {
      const previous = normalizeProjectPath(
        useAppStore.getState().workspace?.path,
      );
      await openProject();
      const nextPath = useAppStore.getState().workspace?.path;
      const nextKey = normalizeProjectPath(nextPath);
      if (nextPath && nextKey && nextKey !== previous) {
        await newSession({ projectPath: nextPath });
      }
    } catch (error) {
      reportError(error);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [busy, close, newSession, openProject, reportError]);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (view === "clone" || event.nativeEvent.isComposing) return;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const rows = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role^="menuitem"]:not(:disabled)')];
    if (!rows.length) return;
    event.preventDefault();
    const current = rows.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1
      : (current + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
    rows[next]?.focus();
    rows[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <AnchoredMenu
      className="home-project-switcher"
      open={open}
      onClose={close}
      menuClassName="home-project-switcher-menu"
      label={t("project.switchProject")}
      role="menu"
      align="start"
      side="top"
      gap={4}
      initialFocus={view === "clone" ? "input" : "selected"}
      onMenuKeyDown={onMenuKeyDown}
      trigger={(ref) => {
        const toggle = () => {
          if (open) {
            close();
            return;
          }
                setView("list");
          setCloneUrl("");
          setOpen(true);
        };
        return (
          <TooltipButton
            ref={ref}
            type="button"
            className="project-underline"
            data-testid="home-project-switcher"
            aria-haspopup="menu"
            aria-expanded={open}
            ariaLabel={`${t("project.switchProject")}: ${temporary ? t("project.noProject") : name}`}
            tooltip={temporary ? t("project.noProjectHint") : (workspace?.path === path ? workspace?.remote?.path : undefined) || path || t("project.switchProject")}
            disabled={busy}
            onClick={toggle}
          >
            {!environment && <IconFolder size={16} aria-hidden="true" />}
            <span className="project-underline-name">{environment ? t("project.selectEnvironment") : name}</span>
            {environment && <IconChevronDown size={12} aria-hidden="true" />}
          </TooltipButton>
        );
      }}
    >
      {view === "clone" ? (
        <div className="home-project-switcher-clone">
          <button
            type="button"
            className="home-project-switcher-item"
            disabled={busy}
            onClick={() => setView("list")}
          >
            <IconChevronLeft size={14} aria-hidden />
            <span className="home-project-switcher-item-name">
              {t("project.clone")}
            </span>
          </button>
          <label className="home-project-switcher-search">
            <IconBranch size={13} aria-hidden />
            <span className="sr-only">{t("project.cloneUrlPlaceholder")}</span>
            <input
              type="text"
              value={cloneUrl}
              placeholder={t("project.cloneUrlPlaceholder")}
              aria-label={t("project.cloneUrlPlaceholder")}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              autoComplete="off"
              disabled={busy}
              onChange={(event) => setCloneUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void startClone();
                }
              }}
            />
          </label>
          <p className="home-project-switcher-clone-hint">
            {cloneTarget
              ? t("project.cloneDestHint", { name: cloneTarget.name })
              : t("project.cloneUrlHint")}
          </p>
          <button
            type="button"
            className="home-project-switcher-clone-submit"
            disabled={busy || !cloneTarget}
            onClick={() => void startClone()}
          >
            {busy ? t("project.cloning") : t("project.cloneAction")}
          </button>
        </div>
      ) : (
        <>
          <div
            className="home-project-switcher-list"
            id="home-project-switcher-list"
            role="none"
          >
            {visible.length === 0 ? (
              <div className="home-project-switcher-empty">
                {t("project.noSearchResults")}
              </div>
            ) : (
              visible.map((project, index) => {
                const current = project.key === activeKey;
                return (
                  <Fragment key={project.key}>
                  {index === 1 && <>
                    <div className="home-project-switcher-divider" role="separator" />
                    <div className="home-project-switcher-heading">{t("project.recentFolders")}</div>
                  </>}
                  <button
                    id={`home-project-switcher-option-${index}`}
                    type="button"
                    role="menuitemradio"
                    aria-checked={current}
                    data-switcher-index={index}
                    className={cx(
                      "home-project-switcher-item",
                      current && "is-current",
                    )}
                    disabled={busy || project.remoteProject?.connected === false}
                    onClick={() => void selectMenuProject(project)}
                  >
                    <span className="home-project-switcher-item-name">
                      {project.name}
                    </span>
                    {current ? (
                      <IconCheck
                        size={14}
                        className="home-project-switcher-check"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                  </Fragment>
                );
              })
            )}
          </div>
          {remoteCatalog.busy && <p role="status">{t("remote:loading")}</p>}
          {remoteCatalog.error && <p role="alert">{remoteCatalog.error}</p>}
          <div className="home-project-switcher-divider" aria-hidden />
          <button
            type="button"
            role="menuitem"
            className="home-project-switcher-item"
            disabled={busy}
            onClick={() => void pickFolder()}
          >
            <span className="home-project-switcher-item-name">
              {t("project.openFolder")}
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="home-project-switcher-item"
            disabled={busy}
            onClick={() => {
              setCloneUrl("");
              setView("clone");
            }}
          >
            <span className="home-project-switcher-item-name">
              {t("project.clone")}
            </span>
          </button>
          {!temporary && workspace && workspace.path === path && workspace.branch && <>
            <div className="home-project-switcher-divider" role="separator" />
            <div className="home-project-switcher-branch"><span>{t("project.currentBranch")}</span><span>{workspace.branch}</span></div>
          </>}
        </>
      )}
    </AnchoredMenu>
  );
}
