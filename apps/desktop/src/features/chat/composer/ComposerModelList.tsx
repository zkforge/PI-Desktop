import { ModelIcon } from "./model-icons/ModelIcon";
import { sameRecentModel, type RecentModel } from "../../../lib/recent-models";
import type { ModelInfo, ProviderPublic } from "@pi-desktop/shared";
import type { TFunction } from "i18next";
import type { RefObject } from "react";
import { IconPin, IconCheck } from "../../../components/icons";
import { TooltipButton } from "../../../components/ui";
import { composerModelDisplayName, sameComposerModelId } from "../../../lib/composer-models";

export type ComposerModelGroup = {
  provider: ProviderPublic;
  providerDisplayName: string;
  models: ModelInfo[];
};

/** One column of model rows, separated by quiet provider headings. */
export function ComposerModelList({
  t, modelListRef, modelGroups, selectedProviderId, selectedModelId,
  selectModel, pins, onTogglePin, disabled,
}: {
  t: TFunction;
  modelListRef: RefObject<HTMLDivElement | null>;
  modelGroups: ComposerModelGroup[];
  selectedProviderId?: string;
  selectedModelId?: string;
  selectModel: (provider: ProviderPublic, modelId: string) => void | Promise<void>;
  pins?: RecentModel[];
  onTogglePin?: (providerId: string, modelId: string) => void;
  disabled?: boolean;
}) {
  const entries = modelGroups.flatMap(group => group.models.map(model => ({ provider: group.provider, model })));
  return (
    <div className="composer-model-body is-compact">
      <div className="composer-model-list" ref={modelListRef}>
        {modelGroups.map(group => <div key={group.provider.id} className="composer-model-provider-group" role="group" aria-label={group.providerDisplayName}>
          <div className="composer-model-provider-heading">{group.providerDisplayName}</div>
          {group.models.map(model => {
          const provider = group.provider;
          const active = selectedProviderId === provider.id && sameComposerModelId(selectedModelId ?? "", model.modelId);
          const pinned = pins?.some(pin => sameRecentModel(pin, { providerId: provider.id, modelId: model.modelId })) ?? false;
          const full = !pinned && (pins?.length ?? 0) >= 4;
          return (
            <div className="composer-model-pin-row" key={`${provider.id}:${model.modelId}`}>
              <button
                type="button"
                title={model.modelId}
                className={`composer-plus-item composer-model-option ${active ? "active" : ""}`}
                role="menuitemradio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => void selectModel(provider, model.modelId)}
              >
                <ModelIcon provider={{ id: provider.id, name: provider.name }} model={{ id: model.modelId, name: composerModelDisplayName(provider, model.modelId, model.displayName) }} />
                <span className="composer-model-option-main">
                  <span className="composer-model-label">{composerModelDisplayName(provider, model.modelId, model.displayName)}</span>
                </span>
                <span className="composer-model-check-slot" aria-hidden="true">
                  {active ? <IconCheck size={16} className="composer-model-check" /> : null}
                </span>
              </button>
              {onTogglePin && <TooltipButton
                className="composer-model-pin"
                tooltip={t(full ? "chat.pinLimit" : pinned ? "chat.unpinModel" : "chat.pinModel")}
                ariaLabel={t(pinned ? "chat.unpinModel" : "chat.pinModel")}
                aria-disabled={full} aria-pressed={pinned} disabled={disabled}
                onClick={() => { if (!full) onTogglePin(provider.id, model.modelId); }}
              ><IconPin size={16} fill={pinned ? "currentColor" : "none"} /></TooltipButton>}
            </div>
          );
          })}
        </div>)}
        {entries.length === 0 && <div className="composer-model-empty">{t("chat.noModelResults")}</div>}
      </div>
    </div>
  );
}
