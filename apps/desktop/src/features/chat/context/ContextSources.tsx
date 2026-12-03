import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { formatCompactTokenCount, type ContextSource, type ContextSourcesSnapshot } from "@pi-desktop/shared";
import { Button, Tooltip } from "../../../components/ui";
import { IconChevronRight } from "../../../components/icons";
import { useAppStore } from "../../../stores/app-store";
import { api } from "../../../lib/api";
import { ContextDialog } from "./ContextDialog";

const PAGE_SIZE = 16000;
const kinds: ContextSource["kind"][] = ["tool", "skill", "instruction", "file", "prompt"];

export function ContextSources({ contextWindow, usedTokens, children }: { contextWindow?: number; usedTokens?: number; children?: ReactNode }) {
  const { t } = useTranslation();
  const sessionId = useAppStore(s => s.activeSessionId);
  const revision = useAppStore(s => `${s.messages.at(-1)?.id}:${s.messages.at(-1)?.status}`);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<{ sessionId: string; snapshot: ContextSourcesSnapshot | null }>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<ContextSource>();
  const [page, setPage] = useState(0);
  const [copyState, setCopyState] = useState("copyPath");
  useEffect(() => { setSelected(undefined); }, [sessionId]);
  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    api.getContextSources(sessionId).then(({ snapshot }) => {
      if (!cancelled) setResult({ sessionId, snapshot });
    }).catch(() => { if (!cancelled) setFailed(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [sessionId, revision, refresh]);
  const snapshot = result && result.sessionId === sessionId ? result.snapshot : null;
  const categories = ["tool", "prompt", "instruction", "skill", "file", "message"] as const;
  return <div className="context-sources">
    {snapshot?.estimatedTokens && contextWindow ? <div className="overview-legend context-source-legend">
      {categories.filter(kind => snapshot.estimatedTokens![kind] > 0).map(kind => <div className="overview-legend-row" key={kind}>
        <span className={`overview-swatch source-${kind}`} aria-hidden />
        <span>{t(`chat.contextSources.${kind}`)}</span>
        <span>≈ {formatCompactTokenCount(snapshot.estimatedTokens![kind])}</span>
        <strong>{(snapshot.estimatedTokens![kind] / contextWindow * 100).toFixed(1)}%</strong>
      </div>)}
      <div className="overview-legend-row"><span className="overview-swatch free" aria-hidden /><span>{t("chat.overviewFreeSpace")}</span>
        <span>{formatCompactTokenCount(Math.max(0, contextWindow - (usedTokens ?? 0)))}</span>
        <strong>{(Math.max(0, contextWindow - (usedTokens ?? 0)) / contextWindow * 100).toFixed(1)}%</strong>
      </div>
    </div> : children}
    <div className="context-sources-toolbar">
      <Tooltip label={snapshot ? t("chat.contextSources.scope", { time: new Date(snapshot.capturedAt).toLocaleString() }) : t("chat.contextSources.unavailable")}>
        <span className="context-sources-estimate" tabIndex={0}>{t("chat.contextSources.estimateNote")}</span>
      </Tooltip>
      <Button type="button" variant="ghost" size="sm" disabled={loading} onClick={() => setRefresh(x => x + 1)}>{t("chat.contextSources.refresh")}</Button>
    </div>
    {loading && !snapshot && <p role="status">{t("chat.contextSources.loading")}</p>}
    {failed ? <p role="alert">{t("chat.contextSources.failed")}</p> : !loading && !snapshot ? <p>{t("chat.contextSources.unavailable")}</p> : null}
    {snapshot && kinds.map(kind => {
      const rows = snapshot.sources.filter(row => row.kind === kind).sort((a, b) => (b.estimatedTokens ?? 0) - (a.estimatedTokens ?? 0));
      if (!rows.length) return null;
      return <details className="context-source-group" key={kind} open={kind === "tool" || kind === "skill"}>
        <summary><IconChevronRight size={14} aria-hidden /><span>{t(`chat.contextSources.${kind}`)}</span><span>{rows.length}</span></summary>
        <ul className="context-source-list">{rows.map(row => <li key={row.id}>
          <Button type="button" variant="ghost" className="context-source-link" title={`${row.path ?? row.name} · ${t(`chat.contextSources.${row.state}`)}`} onClick={() => { setSelected(row); setPage(0); setCopyState("copyPath"); }}>
            <span className={row.path || row.kind === "skill" ? "context-source-file-link" : undefined}>{row.name === "system" ? t("chat.contextSources.composedPrompt") : row.name}</span>
            <span className="context-source-tokens">{row.estimatedTokens === undefined ? "—" : formatCompactTokenCount(row.estimatedTokens)}</span>
          </Button>
        </li>)}</ul>
      </details>;
    })}
    {selected && <ContextDialog title={selected.name} subtitle={t("chat.contextSources.preview")} onClose={() => setSelected(undefined)}>
      <p className="context-source-path">{selected.path ?? t(selected.kind === "prompt" || selected.kind === "tool" ? "chat.contextSources.generated" : "chat.contextSources.noPath")}</p>
      {selected.path && <Button type="button" variant="ghost" size="sm" onClick={async () => {
        try { await navigator.clipboard.writeText(selected.path!); setCopyState("copied"); }
        catch { setCopyState("copyFailed"); }
      }}>{t(`chat.contextSources.${copyState}`)}</Button>}
      <p className="context-sources-note">{t(selected.state === "catalog" ? "chat.contextSources.catalogNote" : "chat.contextSources.previewNote")}</p>
      <pre className="context-source-content">{selected.content.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) || t("chat.contextSources.noText")}</pre>
      {selected.content.length > PAGE_SIZE && <nav className="context-sources-toolbar" aria-label={t("chat.contextSources.pages")}>
        <Button type="button" variant="ghost" disabled={page === 0} onClick={() => setPage(p => p - 1)}>{t("chat.largeTextPreviousPage")}</Button>
        <span>{page + 1} / {Math.ceil(selected.content.length / PAGE_SIZE)}</span>
        <Button type="button" variant="ghost" disabled={(page + 1) * PAGE_SIZE >= selected.content.length} onClick={() => setPage(p => p + 1)}>{t("chat.largeTextNextPage")}</Button>
      </nav>}
    </ContextDialog>}
  </div>;
}
