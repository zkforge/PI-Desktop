import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { TFunction } from "i18next";
import { AnchoredMenu } from "../../../components/settings/AnchoredMenu";
import { Button, Input, Panel, SettingsToggle, TooltipButton } from "../../../components/ui";
import { IconChevronRight, IconFileText, IconPlug, IconPlus, IconSlash } from "../../../components/icons";
import { api } from "../../../lib/api";
import { useAppStore } from "../../../stores/app-store";

export function ComposerAddMenu({ t, blocked, attachmentsAllowed, localToolsAllowed, pasting, pickAndAttach, onCommands, onOpen }: {
  t: TFunction;
  blocked: boolean;
  attachmentsAllowed: boolean;
  localToolsAllowed: boolean;
  pasting: boolean;
  pickAndAttach: () => Promise<void>;
  onCommands: () => void;
  onOpen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const addAnchor = useRef<HTMLDivElement>(null);
  const submenuOwner = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelLeave = () => { if (leaveTimer.current) clearTimeout(leaveTimer.current); };
  useEffect(() => () => { if (leaveTimer.current) clearTimeout(leaveTimer.current); }, []);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const plugins = useAppStore((state) => state.plugins);
  useLayoutEffect(() => {
    if (!pluginsOpen) return;
    const owner = submenuOwner.current;
    const panel = owner?.querySelector<HTMLElement>(".composer-add-plugins");
    if (!owner || !panel) return;
    const update = () => {
      const rect = owner.getBoundingClientRect();
      const left = rect.right + panel.offsetWidth + 6 <= window.innerWidth
        ? rect.width + 6 : -panel.offsetWidth - 6;
      panel.style.left = `${left}px`;
      panel.style.top = `${Math.max(8, rect.bottom - panel.offsetHeight) - rect.top}px`;
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [pluginsOpen, query, plugins.length]);
  const close = () => { setOpen(false); setPluginsOpen(false); setQuery(""); };
  useEffect(() => { if (blocked) { setOpen(false); setPluginsOpen(false); } }, [blocked]);
  const filtered = plugins.filter((plugin) => `${plugin.name} ${plugin.id}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="composer-plus" ref={addAnchor}>
    <AnchoredMenu anchorRef={addAnchor} open={open} onClose={close}
      menuClassName="composer-add-popover" label={t("chat.addAction")} role="dialog"
      side="top" align="start" gap={6} restoreFocus={false} initialFocus="none"
      trigger={(ref) => <TooltipButton ref={ref} type="button" className="icon-btn icon-btn-square"
        tooltip={t("chat.addAction")} ariaLabel={t("chat.addAction")} aria-haspopup="dialog" aria-expanded={open}
        disabled={blocked} onClick={() => { if (open) close(); else { onOpen(); setOpen(true); } }}>
        <IconPlus size={16} aria-hidden="true" />
      </TooltipButton>}
    >
      <Panel className="composer-add-primary">
        <Button variant="ghost" className="composer-add-row" disabled={pasting || !attachmentsAllowed}
          onClick={() => { close(); void pickAndAttach(); }}>
          <IconFileText size={16} /><span>{t("chat.addFilesPhotos")}</span>
        </Button>
        <Button variant="ghost" className="composer-add-row" disabled={!localToolsAllowed}
          onClick={() => { close(); onCommands(); }}>
          <IconSlash size={16} /><span>{t("chat.slashCommands")}</span>
        </Button>
        <div className="composer-add-submenu-owner" ref={submenuOwner}
          onMouseEnter={() => { cancelLeave(); if (localToolsAllowed) setPluginsOpen(true); }}
          onMouseLeave={() => { cancelLeave(); leaveTimer.current = setTimeout(() => setPluginsOpen(false), 120); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") { event.preventDefault(); setPluginsOpen(true); }
            if (event.key === "ArrowLeft") { event.preventDefault(); setPluginsOpen(false); }
          }}>
        <Button variant="ghost" className="composer-add-row"
          disabled={!localToolsAllowed} aria-expanded={pluginsOpen}
          onClick={() => setPluginsOpen((current) => !current)}>
          <IconPlug size={16} /><span>{t("chat.composerPlugins")}</span><IconChevronRight size={14} />
        </Button>
      {pluginsOpen && <Panel className="composer-add-plugins">
        <Input className="composer-add-search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={t("plugins.searchInstalled")} aria-label={t("plugins.searchInstalled")} />
        <div className="composer-add-plugin-list">
          {filtered.length ? filtered.map((plugin) => <div className="composer-add-plugin-row" key={plugin.id}>
            <IconPlug size={16} /><span>{plugin.name}</span>
            <SettingsToggle label={plugin.name} checked={plugin.enabled} busy={busy === plugin.id} disabled={busy !== null}
              onChange={() => {
                setBusy(plugin.id);
                void (async () => {
                  try {
                    if (plugin.enabled) await api.disablePlugin(plugin.id);
                    else await api.enablePlugin(plugin.id);
                    await useAppStore.getState().refreshPlugins();
                  } catch (error) {
                    useAppStore.getState().showToast(error instanceof Error ? error.message : String(error), { variant: "error" });
                  } finally { setBusy(null); }
                })();
              }} />
          </div>) : <div className="composer-add-empty">{t("chat.noMatchingPlugins")}</div>}
        </div>
        <Button variant="ghost" className="composer-add-row composer-add-manage" onClick={() => {
          close(); useAppStore.getState().setPage("plugins");
        }}><IconPlug size={16} /><span>{t("chat.managePlugins")}</span><span aria-hidden="true">↗</span></Button>
      </Panel>}
        </div>
      </Panel>
    </AnchoredMenu>
    </div>
  );
}
