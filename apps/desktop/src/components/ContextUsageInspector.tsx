import { Tooltip } from "./ui";
import { useTranslation } from "react-i18next";
import type { MessageUsage, UiMessage } from "@pi-desktop/shared";
import { composerContextUsage } from "../lib/context-usage";
export function ContextUsageInspector({
  usage,
  contextWindow,
  compactedContextTokens,
}: {
  usage?: MessageUsage;
  turnUsage?: MessageUsage;
  contextWindow?: number;
  contextWindowEstimated?: boolean;
  tools?: UiMessage[];
  responseDurationMs?: number;
  responseOutputTokens?: number;
  responseOutputEstimated?: boolean;
  compactedContextTokens?: number;
}) {
  const { t } = useTranslation();
  const context = usage && contextWindow
    ? composerContextUsage({ usage, contextWindow, compactedContextTokens })
    : { usedPercent: 0, usedTokens: 0 };
  const label = t("chat.usageContextAria", { percent: context.usedPercent, count: context.usedTokens, state: t("chat.usageContextAriaUsed") });
  return <Tooltip className="context-ring-display" label={t("chat.contextUsedPercent", { percent: context.usedPercent })}><span role="img" aria-label={label}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ds-border-default)" strokeWidth="2" />
      <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ds-selection-accent)" strokeWidth="2"
        pathLength="100" strokeDasharray={`${context.usedPercent} 100`} transform="rotate(-90 8 8)" />
    </svg>
  </span></Tooltip>;
}
