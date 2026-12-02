import { Panel } from "../../ui";
import { useTranslation } from "react-i18next";
import {
  formatCompactTokenCount,
  type MessageUsage,
  type UiMessage,
} from "@pi-desktop/shared";
import { useAppStore } from "../../../stores/app-store";
import { formatToolDuration } from "../../../lib/tool-display";
import {
  aggregateToolTokenUsage,
  calculateCacheRate,
  composerContextUsage,
  calculateTokenRate,
  contextOccupancyTokens,
  contextUsageView,
  resolveContextUsageDisplay,
} from "../../../lib/context-usage";
import { useSessionTiming } from "../../../features/chat/context-usage/useSessionTiming";
import { ContextCostKpis } from "../../../features/chat/context-usage/ContextCostKpis";

export function ContextUsageCards({
  usage,
  turnUsage,
  contextWindow,
  contextWindowEstimated = false,
  tools,
  responseDurationMs,
  responseOutputTokens,
  responseOutputEstimated = false,
  compactedContextTokens,
}: {
  usage: MessageUsage;
  turnUsage: MessageUsage;
  contextWindow: number;
  contextWindowEstimated?: boolean;
  tools: UiMessage[];
  responseDurationMs?: number;
  responseOutputTokens?: number;
  responseOutputEstimated?: boolean;
  compactedContextTokens?: number;
}) {
  const { t } = useTranslation();
  // The transcript shows one row per compaction; the inspector adds what those
  // rows cannot — how much of the model context the newest summary occupies.
  const compaction = useAppStore((state) =>
    state.activeSessionId
      ? state.sessionCompactions[state.activeSessionId]?.at(-1)
      : undefined,
  );
  const sessionId = useAppStore((state) => state.activeSessionId);
  const session = useAppStore((state) =>
    state.sessions.find((candidate) => candidate.id === state.activeSessionId),
  );
  const sessionMessages = useAppStore((state) => state.messages);
  const sessionHistory = useAppStore((state) =>
    state.activeSessionId
      ? state.sessionHistory[state.activeSessionId]
      : undefined,
  );
  const isSessionRunning = useAppStore((state) =>
    state.activeSessionId
      ? state.runningSessions[state.activeSessionId] ?? state.isRunning
      : false,
  );
  const modelRequestActivity = useAppStore((state) =>
    state.activeSessionId
      ? state.agentStatuses[state.activeSessionId]?.activity
      : undefined,
  );
  const sessionTiming = useSessionTiming({
    enabled: true,
    session,
    sessionId,
    messages: sessionMessages,
    history: sessionHistory,
    isRunning: isSessionRunning,
    modelRequestActivity,
  });
  const context = composerContextUsage({
    usage,
    contextWindow,
    compactedContextTokens,
  });
  // The display preference flips the leading figure only; capacity colors
  // still follow remaining space so the warning state keeps one meaning.
  const usageDisplay = useAppStore((state) =>
    resolveContextUsageDisplay(state.settings?.contextUsageDisplay),
  );
  const display = contextUsageView(context, usageDisplay);
  // Occupancy, turn total, and provider cache/input/output are the last
  // model request. Summing every tool-loop call inflates cache read past
  // the window (OpenCode last-message accounting).
  const turnTotal = contextOccupancyTokens(usage);
  const throughput = calculateTokenRate(
    responseOutputTokens ?? turnUsage.outputTokens,
    responseDurationMs,
  );
  const cacheRate = calculateCacheRate(
    usage.inputTokens,
    usage.cacheReadTokens,
  );
  const formatTimingValue = (durationMs?: number, percent?: number) => {
    if (sessionTiming.historyStatus === "loading") return "…";
    if (sessionTiming.historyStatus === "error" || durationMs === undefined) {
      return t("chat.usageTimingUnavailable");
    }
    return `${formatToolDuration(durationMs / 1_000)}${
      percent === undefined ? "" : ` · ${percent}%`
    }`;
  };
  const timingBreakdown = sessionTiming.breakdown;
  const networkRequestValue = formatTimingValue(
    timingBreakdown?.networkRequestMs,
    timingBreakdown?.networkRequestPercent,
  );
  const modelResponseValue = formatTimingValue(
    timingBreakdown?.modelResponseMs,
    timingBreakdown?.modelResponsePercent,
  );
  const toolCallValue = formatTimingValue(
    timingBreakdown?.toolCallMs,
    timingBreakdown?.toolCallPercent,
  );
  const toolRows = aggregateToolTokenUsage(tools);
  const toolTotal = toolRows.reduce(
    (total, row) => total + row.totalTokens,
    0,
  );
  return <>
    <section aria-label={t("chat.usageContextLabel")}><Panel className="overview-card"><h2>{t("chat.usageContextLabel")}</h2>
      <div className="context-inspector-heading">
        <strong className="context-inspector-heading-value">
          {display.display === "used"
            ? t("chat.usageContextSpent", {
                count: formatCompactTokenCount(display.tokens),
              })
            : t("chat.usageContextLeft", {
                count: formatCompactTokenCount(display.tokens),
              })}
        </strong>
        <strong className="context-inspector-heading-percent">
          {display.percent}%
        </strong>
      </div>
      <div className="context-inspector-window">
        <span>{t("chat.usageContextWindow")}</span>
        <strong>
          {t("chat.usageContextTokens", {
            used: formatCompactTokenCount(context.usedTokens),
            window: `${contextWindowEstimated ? "≈ " : ""}${formatCompactTokenCount(contextWindow)}`,
          })}
        </strong>
        <span className="context-inspector-window-percent">
          {context.usedPercent}%
        </span>
      </div>
      <div className="context-inspector-summary">
        <div className="context-inspector-summary-row">
          <strong>{t("chat.usageProviderUsage")}</strong>
          <span className="context-inspector-summary-values">
            <span>
              {t("chat.usageInput")} {formatCompactTokenCount(usage.inputTokens)}
            </span>
            <span>
              {t("chat.usageOutput")} {formatCompactTokenCount(usage.outputTokens)}
            </span>
            {usage.cacheReadTokens !== undefined ? (
              <span>
                {t("chat.usageCacheRead")} {formatCompactTokenCount(usage.cacheReadTokens)}
              </span>
            ) : null}
            {cacheRate !== undefined ? (
              <span>
                {t("chat.usageCacheRate")} {cacheRate}%
              </span>
            ) : null}
            {usage.cacheWriteTokens !== undefined ? (
              <span>
                {t("chat.usageCacheWrite")} {formatCompactTokenCount(usage.cacheWriteTokens)}
              </span>
            ) : null}
            {usage.reasoningTokens !== undefined ? (
              <span>
                {t("chat.usageReasoning")} {formatCompactTokenCount(usage.reasoningTokens)}
              </span>
            ) : null}
          </span>
        </div>
        <div className="context-inspector-summary-row">
          <strong>{t("chat.usageTools")}</strong>
          <span className="context-inspector-summary-values">
            {toolRows.length > 0
              ? t("chat.usageToolsSummary", {
                  count: toolRows.length,
                  calls: tools.length,
                  tokens: formatCompactTokenCount(toolTotal),
                })
              : t("chat.usageNoTools")}
          </span>
        </div>
      </div>
      {compaction ? (
        <div className="context-inspector-compaction">
          <span>
            {t("chat.usageCompaction", { times: compaction.generation })}
          </span>
          <strong title={compaction.summarized && !compaction.fallback && compaction.summary?.trim() ? compaction.summary : undefined}>~{formatCompactTokenCount(compaction.summaryTokens)}</strong>
        </div>
      ) : null}
    </Panel></section>
    <section aria-label={t("chat.sessionUsageTitle")}><Panel className="overview-card"><h2>{t("chat.sessionUsageTitle")}</h2>
      <div className="context-inspector-kpis">
        <div>
          <span>{t("chat.usageTurnTotal")}</span>
          <strong>{formatCompactTokenCount(turnTotal)}</strong>
        </div>
        <div>
          <span>{t("chat.usageThroughputLabel")}</span>
          <strong>
            {throughput === undefined
              ? t("chat.usageThroughputUnavailable")
              : t(
                  responseOutputEstimated
                    ? "chat.usageThroughputEstimated"
                    : "chat.usageThroughput",
                  {
                    count: formatCompactTokenCount(throughput),
                  },
                )}
          </strong>
        </div>
      </div>
      <ContextCostKpis
        open={true}
        sessionId={sessionId ?? undefined}
        turnUsage={turnUsage}
        refreshKey={`${session?.updatedAt ?? ""}:${isSessionRunning}:${turnUsage.totalTokens}:${turnUsage.cost?.total ?? ""}`}
      />
      {sessionTiming.timing ? (
        <div className="context-inspector-kpis">
          <div>
            <span>{t("chat.usageSessionTime")}</span>
            <strong>
              {formatToolDuration(sessionTiming.timing.elapsedMs / 1_000)}
            </strong>
          </div>
        </div>
      ) : null}
      {sessionTiming.timing ? (
        <div
          className="context-inspector-summary"
          aria-busy={sessionTiming.historyStatus === "loading"}
        >
          <div className="context-inspector-summary-row">
            <strong title={t("chat.usageNetworkRequestHelp")}>
              {t("chat.usageNetworkRequest")}
            </strong>
            <span className="context-inspector-summary-values">
              {networkRequestValue}
            </span>
          </div>
          <div className="context-inspector-summary-row">
            <strong title={t("chat.usageModelResponseHelp")}>
              {t("chat.usageModelResponse")}
            </strong>
            <span className="context-inspector-summary-values">
              {modelResponseValue}
            </span>
          </div>
          <div className="context-inspector-summary-row">
            <strong title={t("chat.usageToolCallsHelp")}>
              {t("chat.usageToolCalls")}
            </strong>
            <span className="context-inspector-summary-values">
              {toolCallValue}
            </span>
          </div>
        </div>
      ) : null}

    </Panel></section>
  </>;
}
