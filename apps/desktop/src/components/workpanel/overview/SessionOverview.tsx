import { ContextSources } from "../../../features/chat/context/ContextSources";
import { useTranslation } from "react-i18next";
import { OverviewCard } from "./OverviewCard";
import { useMemo } from "react";
import { useAppStore } from "../../../stores/app-store";
import { latestTurnContextInspector } from "../../../lib/latest-turn-context";
import { SessionContextCard } from "../../../features/chat/context/SessionContextCard";
import { supportsSessionContext } from "../../../features/chat/context/use-session-context";
import { ContextUsageCards } from "./ContextUsageCards";

export function SessionOverview() {
  const { t } = useTranslation();
  const session = useAppStore(s => s.sessions.find(item => item.id === s.activeSessionId));
  const messages = useAppStore(s => s.messages);
  const models = useAppStore(s => s.providerModels);
  const providers = useAppStore(s => s.providers);
  const compactions = useAppStore(s => s.activeSessionId ? s.sessionCompactions[s.activeSessionId] : undefined);
  const usage = useMemo(() => latestTurnContextInspector(messages, models, providers, compactions, session), [messages, models, providers, compactions, session]);
  return <div className="session-overview">
    {usage ? <ContextUsageCards {...usage} /> : <>
      <OverviewCard id="context" title={t("chat.usageContextLabel")}><p>{t("chat.contextCard.empty")}</p><ContextSources key={session?.id} /></OverviewCard>
      <OverviewCard id="usage" title={t("chat.sessionUsageTitle")}><p>{t("chat.contextCard.empty")}</p></OverviewCard>
    </>}
    {supportsSessionContext(session) ? <SessionContextCard key={session.id} session={session} /> :
      <OverviewCard id="environment" title={t("chat.environmentTitle")}><p>{t("chat.contextCard.empty")}</p></OverviewCard>}
  </div>;
}
