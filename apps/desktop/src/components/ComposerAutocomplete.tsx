import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ComposerCommand } from "@pi-desktop/shared";
import type {
  CompletionController,
  CompletionItem,
} from "../features/chat/composer/hooks/useComposerCompletions";
import {
  IconBookOpen,
  IconBot,
  IconFileText,
  IconFolder,
  IconPlug,
  IconSlash,
  IconSparkles,
} from "./icons";
import { Button } from "./ui";
import { AnchoredMenu } from "./settings/AnchoredMenu";

/**
 * Composer autocomplete panel: slash commands use a compact name-only list;
 * file and agent mentions share the same compact surface. Focus stays in the textarea — rows accept on
 * mousedown so the caret never leaves the draft.
 */

function Highlighted({
  text,
  ranges,
}: {
  text: string;
  ranges: Array<[number, number]>;
}) {
  if (ranges.length === 0) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push(<span key={`t${at}`}>{text.slice(at, start)}</span>);
    parts.push(
      <span key={`h${start}`} className="composer-ac-hl">
        {text.slice(start, end)}
      </span>,
    );
    at = end;
  }
  if (at < text.length) parts.push(<span key={`t${at}`}>{text.slice(at)}</span>);
  return <>{parts}</>;
}

const GROUP_KEYS: Record<ComposerCommand["kind"], string> = {
  template: "chat.slashGroupTemplates",
  builtin: "chat.slashGroupApp",
  plugin: "chat.slashGroupPlugins",
  extension: "chat.slashGroupExtensions",
  skill: "chat.slashGroupSkills",
  mcp: "chat.slashGroupMcp",
};

function CommandIcon({ kind }: { kind: ComposerCommand["kind"] }) {
  if (kind === "template") return <IconSlash size={14} />;
  if (kind === "skill") return <IconBookOpen size={14} />;
  if (kind === "plugin" || kind === "extension" || kind === "mcp") return <IconPlug size={14} />;
  return <IconSparkles size={14} />;
}

export function ComposerAutocomplete({
  anchorRef,
  ac,
  onAccept,
}: {
  anchorRef: React.RefObject<HTMLElement | null>;
  ac: CompletionController;
  onAccept: (index: number) => void;
}) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const slash = ac.mode === "slash";
  const compact = slash || ac.mode === "file";
  const selected = ac.items[ac.highlight];
  const description = selected?.kind === "command" ? selected.command.description
    : selected?.kind === "plugin" ? selected.row.detail
    : selected?.kind === "agent" ? selected.agent.description
    : selected?.kind === "path" ? selected.entry.path : undefined;
  useLayoutEffect(() => {
    const detail = detailRef.current;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-ac-index="${ac.highlight}"]`);
    const menu = listRef.current?.parentElement;
    if (!detail || !row || !menu) return;
    const position = () => {
      const rect = row.getBoundingClientRect();
      const bounds = menu.getBoundingClientRect();
      const left = bounds.right + 4 + detail.offsetWidth <= window.innerWidth - 8
        ? bounds.right + 4 : Math.max(8, bounds.left - detail.offsetWidth - 4);
      detail.style.left = `${left}px`;
      detail.style.top = `${Math.max(8, Math.min(rect.top, window.innerHeight - detail.offsetHeight - 8))}px`;
    };
    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [ac.highlight, ac.open, description, hovered, compact]);
  useEffect(() => { if (!ac.open) setHovered(false); }, [ac.open]);

  useEffect(() => {
    if (!ac.open) return;
    listRef.current
      ?.querySelector(`[data-ac-index="${ac.highlight}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [ac.open, ac.highlight]);

  if (!ac.open) return null;

  const renderRow = (item: CompletionItem, index: number) => {
    const active = index === ac.highlight;
    const rowClass = `composer-plus-item composer-ac-item ${active ? "kb-active" : ""}`;
    const commonProps = {
      key:
        item.kind === "command"
          ? `c:${item.command.kind}:${item.command.name}`
          : item.kind === "agent"
            ? `a:${item.agent.name}`
            : item.kind === "plugin"
              ? `pl:${item.pluginId}:${index}`
              : `p:${item.entry.path}`,
      type: "button" as const,
      role: "option" as const,
      "aria-selected": active,
      "data-ac-index": index,
      className: rowClass,
      // Mousedown keeps focus in the textarea (input-retained overlay).
      onMouseDown: (e: React.MouseEvent) => {
        e.preventDefault();
        onAccept(index);
      },
      onMouseMove: () => ac.setHighlight(index),
    };
    if (item.kind === "command" && slash) {
      return <Button {...commonProps} variant="ghost" aria-label={`/${item.command.name}`}>
        <span className="composer-ac-name">{item.command.name.replace(/^skill:/, "")}</span>
      </Button>;
    }
    if (item.kind === "command") {
      return (
        <button {...commonProps}>
          <span className="composer-ac-icon">
            <CommandIcon kind={item.command.kind} />
          </span>
          <span className="composer-ac-name">
            /<Highlighted text={item.command.name} ranges={item.match.ranges} />
          </span>
          {(item.command.kind === "skill" || item.command.kind === "mcp") && item.command.title !== item.command.name ? (
            <span className="composer-ac-hint">{item.command.title}</span>
          ) : null}
          {item.command.argumentHint ? (
            <span className="composer-ac-hint">{item.command.argumentHint}</span>
          ) : null}
          {item.command.description ? (
            <span className="composer-ac-desc">{item.command.description}</span>
          ) : null}
        </button>
      );
    }
    if (item.kind === "agent") {
      return (
        <button {...commonProps} aria-label={`@${item.agent.name}`} title={compact ? undefined : item.agent.description}>
          <span className="composer-ac-icon">
            <IconBot size={14} />
          </span>
          <span className="composer-ac-name">
            @<Highlighted text={item.agent.name} ranges={item.match.ranges} />
          </span>
          {item.agent.description ? (
            <span className="composer-ac-desc">{item.agent.description}</span>
          ) : null}
        </button>
      );
    }
    if (item.kind === "plugin") {
      return (
        <button {...commonProps} title={compact ? undefined : item.row.detail}>
          <span className="composer-ac-icon">
            <IconPlug size={14} />
          </span>
          <span className="composer-ac-name">{item.row.label}</span>
          {item.row.detail ? <span className="composer-ac-desc">{item.row.detail}</span> : null}
        </button>
      );
    }
    const isDir = item.entry.kind === "dir";
    const name = item.entry.path.split("/").pop() ?? item.entry.path;
    const displayName = `${name}${isDir ? "/" : ""}`;
    return (
      <button
        {...commonProps}
        aria-label={item.entry.path}
        title={compact ? undefined : item.entry.path}
      >
        <span className="composer-ac-icon">
          {isDir ? <IconFolder size={14} /> : <IconFileText size={14} />}
        </span>
        <span className="composer-ac-name">{displayName}</span>
        <span className="composer-ac-path">{item.entry.path}</span>
      </button>
    );
  };

  const rows: React.ReactNode[] = [];
  let lastGroup: string | null = null;
  // Files carry a heading only beside an Agents group (ADR 0346); a plain
  // `@` file list stays as it was.
  const hasAgents = ac.items.some((item) => item.kind === "agent");
  ac.items.forEach((item, index) => {
    if (compact) { rows.push(renderRow(item, index)); return; }
    if ((item.kind === "agent" || (item.kind === "path" && hasAgents)) && lastGroup !== item.kind) {
      lastGroup = item.kind;
      rows.push(
        <div key={`g:${item.kind}`} className="composer-model-group-label">
          {t(item.kind === "agent" ? "chat.mentionGroupAgents" : "chat.mentionGroupFiles")}
        </div>,
      );
    } else if (item.kind === "command") {
      const group = item.command.kind;
      if (group !== lastGroup) {
        lastGroup = group;
        rows.push(
          <div key={`g:${group}`} className="composer-model-group-label">
            {t(GROUP_KEYS[group])}
          </div>,
        );
      }
    } else if (item.kind === "plugin" && lastGroup !== `plugin:${item.pluginId}`) {
      // A plugin's rows sit under its own name, after the host's.
      lastGroup = `plugin:${item.pluginId}`;
      rows.push(
        <div key={`g:${lastGroup}`} className="composer-model-group-label">
          {item.pluginName}
        </div>,
      );
    }
    rows.push(renderRow(item, index));
  });

  const emptyKey =
    ac.mode === "file"
      ? ac.noWorkspace
        ? "chat.fileNoWorkspace"
        : "chat.fileEmpty"
      : "chat.slashEmpty";

  return (
    <AnchoredMenu
      className="composer-autocomplete-anchor"
      open={ac.open}
      onClose={ac.close}
      anchorRef={anchorRef}
      menuClassName={`composer-autocomplete${compact ? " composer-compact-menu" : ""}${slash ? " composer-slash-menu" : ""}`}
      label={t(
        ac.mode === "file"
          ? "chat.fileMenu"
          : ac.mode === "plugin"
            ? "chat.pluginTriggerMenu"
            : "chat.slashMenu",
      )}
      role="listbox"
      side="top"
      gap={4}
      matchAnchorWidth={!compact}
      initialFocus="none"
      trigger={() => null}
    >
      <div className="composer-ac-list" ref={listRef} onMouseMove={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onScroll={() => setHovered(false)}>
        {rows.length > 0 ? (
          rows
        ) : (
          <div className="composer-model-empty">{t(emptyKey)}</div>
        )}
      </div>
      {!compact && <div className="composer-ac-footer">
        <span>{t("chat.acHint")}</span>
        {ac.truncated ? (
          <span className="composer-ac-truncated">{t("chat.fileTruncated")}</span>
        ) : null}
      </div>}
      {compact && hovered && description && <div ref={detailRef} className="composer-slash-description" role="tooltip">
        {description}
      </div>}
    </AnchoredMenu>
  );
}
