import { ModelIcon } from "./model-icons/ModelIcon";
import { fastModeBillingOn } from "@pi-desktop/shared";
import { useAppStore } from "../../../stores/app-store";
import type { TFunction } from "i18next";
import { useEffect, useState, type ReactNode } from "react";
import { ComposerModelList } from "./ComposerModelList";
import { AnchoredMenu } from "../../../components/settings/AnchoredMenu";
import { IconCheck, IconZap } from "../../../components/icons";
import { Button, SettingsToggle, TooltipButton } from "../../../components/ui";
import type { useComposerModelMenu } from "./hooks/useComposerModelMenu";
import { ComposerSideMenu } from "./ComposerSideMenu";
import { usePinnedModels } from "./hooks/usePinnedModels";
import { composerModelDisplayName, sameComposerModelId } from "../../../lib/composer-models";
import { sameRecentModel } from "../../../lib/recent-models";

type ModelMenuController = ReturnType<typeof useComposerModelMenu>;

export type ComposerModelPickerProps = {
  t: TFunction;
  controller: ModelMenuController;
  modelLabel: string;
  thinkingLabel: string;
  thinkingLevel: string;
  /** The selected model asks for OpenAI's priority tier (ADR 0334). */
  fastMode?: boolean;
  onToggleFastMode?: () => Promise<void>;
  selectedProviderId?: string;
  selectedModelId?: string;
  controlsBlocked: boolean;
  onCloseOtherMenus: () => void;
  rootActions?: ReactNode;
  /** Opens the Models settings destination; omitted where Settings is the host. */
  onOpenModelSettings?: () => void;
};

/** Model/reasoning picker with its keyboard and focus contract intact. */
export function ComposerModelPicker({
  t,
  controller,
  modelLabel,
  thinkingLabel,
  thinkingLevel,
  fastMode = false,
  onToggleFastMode,
  selectedProviderId,
  selectedModelId,
  controlsBlocked,
  onCloseOtherMenus,
  rootActions,
  onOpenModelSettings,
}: ComposerModelPickerProps) {
  const {
    open,
    setOpen,
    setQuery,
    setModelHighlight,
    modelListRef,
    thinkingMenuLevels,
    selectModel,
    commitThinkingLevel,
  } = controller;
  const [sideMenu, setSideMenu] = useState<"models" | null>(null);
  const [thinkingOpen, setThinkingOpen] = useState(false);
  useEffect(() => setThinkingOpen(false), [selectedProviderId, selectedModelId]);
  useEffect(() => { if (!open) setSideMenu(null); }, [open]);
  const fastProvider = useAppStore(state => state.providers.find(provider => provider.id === selectedProviderId));
  const fastSupported = Boolean(fastModeBillingOn(fastProvider?.apiStyle));
  const showFast = Boolean(onToggleFastMode);
  const effortLabel = t(`chat.effortLevels.${thinkingLevel}`, { defaultValue: thinkingLabel });
  const fastSuffix = fastMode ? ` · ${t("chat.fastModeBadge")}` : "";

  const { pins, save } = usePinnedModels();
  const all = controller.allModelGroups.flatMap(group => group.models.map(model => ({ provider: group.provider, model })));
  const availablePins = pins.flatMap(pin => {
    const entry = all.find(entry => sameRecentModel(pin, { providerId: entry.provider.id, modelId: entry.model.modelId }));
    return entry ? [entry] : [];
  });
  const pinned = pins.length ? availablePins : all.slice(0, 4);
  const pinnedRefs = pinned.map(entry => ({ providerId: entry.provider.id, modelId: entry.model.modelId }));
  const togglePin = (providerId: string, modelId: string) => {
    const target = { providerId, modelId };
    const next = pinnedRefs.some(pin => sameRecentModel(pin, target))
      ? pinnedRefs.filter(pin => !sameRecentModel(pin, target)) : [...pinnedRefs, target];
    if (next.length > 4) return;
    try { save(next); } catch (error) { useAppStore.getState().showToast(String(error), { variant: "error" }); }
  };
  return (
    <>
    <AnchoredMenu
      className="composer-model-thinking"
      open={open}
      onClose={() => setOpen(false)}
      menuClassName="composer-model-menu composer-model-thinking-menu composer-pinned-menu"
      label={`${t("chat.model")} ${t("chat.reasoningLevel")}`}
      role="menu"
      align="end"
      side="top"
      gap={4}
      initialFocus="selected"
      onMenuKeyDown={event => {
        if (event.nativeEvent.isComposing || event.target instanceof HTMLInputElement) return;
        if (!event.metaKey && !event.ctrlKey && !event.altKey && /^[1-4]$/.test(event.key)) {
          const entry = pinned[Number(event.key) - 1];
          if (entry && !controlsBlocked) { event.preventDefault(); void selectModel(entry.provider, entry.model.modelId); }
        }
        if ((event.target as HTMLElement).closest(".composer-side-menu")) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const rows = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")].filter(row => !row.closest(".composer-side-menu"));
          const index = rows.indexOf(document.activeElement as HTMLButtonElement);
          rows[(index + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]?.focus();
        }
      }}
      trigger={(ref) => (
        <TooltipButton
          ref={ref}
          type="button"
          className={`icon-btn composer-model-thinking-chip ${open ? "active" : ""}`}
          tooltip={`${modelLabel} · ${t("chat.reasoningLevel")}: ${effortLabel}${fastSuffix}`}
          ariaLabel={`${t("chat.model")}: ${modelLabel}. ${t("chat.reasoningLevel")}: ${effortLabel}${fastSuffix}`}
          aria-haspopup="menu"
          aria-expanded={open}
          disabled={controlsBlocked}
          onClick={() => {
            onCloseOtherMenus();
            setThinkingOpen(false);
            if (!open) {
              setQuery("");
              setModelHighlight(-1);
            }
            setOpen((current) => !current);
          }}
        >
          <span className="composer-model-thinking-model">{modelLabel}</span>
          {fastMode ? (
            <span className="composer-model-thinking-fast" aria-hidden="true">
              <IconZap size={12} />
            </span>
          ) : null}
        </TooltipButton>
      )}
    >
      <div className="composer-menu-root" onMouseMove={() => setModelHighlight(-1)} onMouseLeave={() => setModelHighlight(-1)}>
        {rootActions}
        {pinned.map(({ provider, model }, index) => <button key={`${provider.id}:${model.modelId}`} type="button" role="menuitemradio"
          aria-checked={selectedProviderId === provider.id && sameComposerModelId(selectedModelId ?? "", model.modelId)} disabled={controlsBlocked}
          className="composer-plus-item" onClick={() => void selectModel(provider, model.modelId)}>
          <ModelIcon provider={{ id: provider.id, name: provider.name }} model={{ id: model.modelId, name: composerModelDisplayName(provider, model.modelId, model.displayName) }} />
          <span className="composer-pinned-name">{composerModelDisplayName(provider, model.modelId, model.displayName)}
          </span>
          {selectedProviderId === provider.id && sameComposerModelId(selectedModelId ?? "", model.modelId) ? <IconCheck size={16} /> : <span className="composer-option-number">{index + 1}</span>}
        </button>)}
        <ComposerSideMenu label={t("chat.moreModels")} open={sideMenu === "models"} setOpen={value => setSideMenu(value ? "models" : null)}>
          <ComposerModelList
            pins={pinnedRefs} onTogglePin={togglePin}
            t={t} modelListRef={modelListRef}
            modelGroups={controller.allModelGroups}
            selectModel={selectModel} disabled={controlsBlocked}
            selectedProviderId={selectedProviderId} selectedModelId={selectedModelId}
          />
        </ComposerSideMenu>
        {showFast && <>
          <div className="composer-menu-separator" role="separator" />
          <div className="composer-fast-row"><span>{t("chat.fastModeBadge")}</span><SettingsToggle checked={fastMode} label={t("chat.fastModeBadge")} disabled={controlsBlocked || !fastSupported}
            onChange={() => { void onToggleFastMode?.().catch(error => useAppStore.getState().showToast(String(error), { variant: "error" })); }} /></div>
        </>}
        {showFast && !fastSupported && <div className="composer-fast-hint">{t("chat.fastModeUnsupported")}</div>}
        {onOpenModelSettings && <button type="button" role="menuitem" className="composer-plus-item" onClick={() => { setOpen(false); onOpenModelSettings(); }}>{t("chat.modelSettings")}</button>}

      </div>
    </AnchoredMenu>
    {thinkingMenuLevels.length > 1 ? (
      <AnchoredMenu
        className="composer-thinking-picker"
        open={thinkingOpen}
        onClose={() => setThinkingOpen(false)}
        menuClassName="composer-model-menu composer-pinned-menu composer-thinking-menu"
        label={t("chat.reasoningLevel")}
        role="menu"
        align="end"
        side="top"
        gap={4}
        initialFocus="selected"
        trigger={ref => (
          <TooltipButton ref={ref} type="button"
            className={`icon-btn composer-thinking-trigger${thinkingOpen ? " active" : ""}`}
            tooltip={`${t("chat.reasoningLevel")}: ${effortLabel}`}
            ariaLabel={`${t("chat.reasoningLevel")}: ${effortLabel}`}
            aria-haspopup="menu" aria-expanded={thinkingOpen}
            disabled={controlsBlocked}
            onClick={() => {
              onCloseOtherMenus();
              setOpen(false);
              setThinkingOpen(current => !current);
            }}>
            <span className="composer-model-thinking-level" data-effort={thinkingLevel}>{effortLabel}</span>
          </TooltipButton>
        )}
      >
        {thinkingMenuLevels.map(level => (
          <Button key={level} variant="ghost" type="button" role="menuitemradio"
            aria-checked={thinkingLevel === level}
            className="composer-plus-item" disabled={controlsBlocked}
            onClick={() => { void commitThinkingLevel(level); setThinkingOpen(false); }}>
            <span className="flex-1 text-left">{t(`chat.effortLevels.${level}`, { defaultValue: level })}</span>
            {thinkingLevel === level ? <IconCheck size={16} /> : null}
          </Button>
        ))}
      </AnchoredMenu>
    ) : null}
    </>
  );
}
