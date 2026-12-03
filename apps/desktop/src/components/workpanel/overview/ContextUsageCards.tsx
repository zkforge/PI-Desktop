import { ContextSources } from "../../../features/chat/context/ContextSources";
import { OverviewCard } from "./OverviewCard";
import { IconChevronRight } from "../../icons";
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
  // The display preference flips the summary; the track always shows occupancy.
  const usageDisplay = useAppStore((state) =>
    resolveContextUsageDisplay(state.settings?.contextUsageDisplay),
  );
  const display = contextUsageView(context, usageDisplay);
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
    <OverviewCard id="context" title={t("chat.usageContextLabel")}>
      <div className="overview-context-summary">
        <strong>{t(display.display === "used" ? "chat.usageContextAriaUsed" : "chat.usageContextAriaRemaining")} {display.percent}%</strong>
        <span>{contextWindowEstimated || compactedContextTokens !== undefined ? "≈ " : ""}{formatCompactTokenCount(context.usedTokens)} / {formatCompactTokenCount(contextWindow)}</span>
      </div>
      <div className="overview-progress" role="progressbar" aria-label={t("chat.usageContextLabel")}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={context.usedPercent}>
        <span style={{ width: `${context.usedRatio * 100}%` }} />
      </div>
      <ContextSources key={sessionId} contextWindow={contextWindow} usedTokens={context.usedTokens}>
      <div className="overview-legend">
        {(compactedContextTokens !== undefined
          ? [{ label: t("chat.usageCompaction", { times: compaction?.generation ?? 1 }), tokens: context.usedTokens, color: "accent" }]
          : [
              { label: t("chat.usageInput"), tokens: usage.inputTokens, color: "accent" },
              { label: t("chat.usageOutput"), tokens: usage.outputTokens, color: "output" },
              { label: t("chat.usageCacheRead"), tokens: usage.cacheReadTokens, color: "cache" },
              { label: t("chat.usageCacheWrite"), tokens: usage.cacheWriteTokens, color: "write" },
            ]).concat([{ label: t("chat.overviewFreeSpace"), tokens: context.remainingTokens, color: "free" }])
          .filter(row => row.tokens !== undefined).map(row => <div className="overview-legend-row" key={row.label}>
            <span className={`overview-swatch ${row.color}`} aria-hidden />
            <span>{row.label}</span><span>{formatCompactTokenCount(row.tokens ?? 0)}</span>
            <strong>{((row.tokens ?? 0) / contextWindow * 100).toFixed(1)}%</strong>
          </div>)}
      </div>
      {toolRows.length > 0 ? <details className="overview-tools">
        <summary><IconChevronRight size={14} aria-hidden /><span>{t("chat.usageTools")}</span><span>{toolRows.length}</span></summary>
        <p>{t("chat.usageToolsSummary", { count: toolRows.length, calls: tools.length, tokens: formatCompactTokenCount(toolTotal) })}</p>
        {toolRows.map((row, index) => <div className="overview-row" key={row.toolName ?? index}>
          <span>{row.toolName ?? t("chat.usageTools")}</span><span>≈ {formatCompactTokenCount(row.totalTokens)}</span>
        </div>)}
      </details> : <p>{t("chat.usageNoTools")}</p>}
      </ContextSources>
      {compaction ? (
        <div className="context-inspector-compaction">
          <span>
            {t("chat.usageCompaction", { times: compaction.generation })}
          </span>
          <strong title={compaction.summarized && !compaction.fallback && compaction.summary?.trim() ? compaction.summary : undefined}>~{formatCompactTokenCount(compaction.summaryTokens)}</strong>
        </div>
      ) : null}
    </OverviewCard>
    <OverviewCard id="usage" title={t("chat.sessionUsageTitle")}>
      {[
        [t("chat.usageInput"), formatCompactTokenCount(usage.inputTokens)],
        [t("chat.usageOutput"), formatCompactTokenCount(usage.outputTokens)],
        // Cache read/write already sit in the Context legend; this card keeps the rate.
        ...(cacheRate !== undefined ? [[t("chat.usageCacheRate"), `${cacheRate}%`]] : []),
        ...(usage.reasoningTokens ? [[t("chat.usageReasoning"), formatCompactTokenCount(usage.reasoningTokens)]] : []),
      ].map(([label, value]) => <div className="overview-row" key={label}><span>{label}</span><span>{value}</span></div>)}
      <div className="context-inspector-kpis">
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

    </OverviewCard>
  </>;
}
