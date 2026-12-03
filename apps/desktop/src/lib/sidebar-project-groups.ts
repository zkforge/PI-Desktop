import type { SidebarSessionFamily } from "./session-collaboration-sidebar";
import type { ProjectMeta, ProjectSort } from "./sidebar-preferences";
import { normalizeProjectPath } from "./sidebar-preferences";
import { compareProjectGroups } from "./project-order";

/** Historical and remote workspaces stay distinct without reopening projects. */
export function groupProjectSessionFamilies(
  families: SidebarSessionFamily[],
  names: ReadonlyMap<string, string>,
  projectMeta: Record<string, ProjectMeta>,
  sort: ProjectSort,
  temporaryLabel: string,
  limit: number,
) {
  const groups = new Map<string, { id: string; label: string; families: SidebarSessionFamily[]; hidden: number; path: string | null }>();
  for (const family of families) {
    const session = family.session;
    const path = normalizeProjectPath(session.projectPath);
    const remote = session.source === "remote" || session.id.startsWith("remote:");
    const key = remote ? `remote:${session.remoteHostKey ?? ""}:${session.remoteProjectId ?? path ?? ""}` : path ?? "temporary";
    let group = groups.get(key);
    if (!group) {
      const fallbackName = path?.split("/").filter(Boolean).at(-1) ?? temporaryLabel;
      const name = remote ? session.remoteWorkspaceLabel ?? fallbackName : (path ? names.get(path) ?? projectMeta[path]?.name : undefined) ?? fallbackName;
      group = { id: `project:${key}`, label: name, families: [], hidden: 0, path: remote ? null : path };
      groups.set(key, group);
    }
    group.families.push(family);
  }
  const result = [...groups.values()].sort((a, b) => {
    const input = (group: typeof a) => {
      const meta = projectMeta[group.path ?? ""];
      return { key: group.id, name: group.label, sessions: group.families.map(family => family.session), archived: meta?.archived, pinned: meta?.pinned, manualOrder: meta?.order };
    };
    return compareProjectGroups(input(a), input(b), sort);
  });
  for (const group of result) {
    group.hidden = Math.max(0, group.families.length - limit);
    group.families = group.families.slice(0, limit);
  }
  if (!result.length) result.push({ id: "project:temporary", label: temporaryLabel, families: [], hidden: 0, path: null });
  return result;
}
