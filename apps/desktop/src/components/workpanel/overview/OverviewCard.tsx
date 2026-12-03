import { IconChevronDown } from "../../icons";
import { useId, useState, type ReactNode } from "react";
import { useSessionInfo, type SessionInfoCardId } from "./session-info-store";
import { Button, Panel, TooltipButton } from "../../ui";

export function OverviewCard({ id, title, children, className = "" }: {
  id: "context" | "usage" | "environment";
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(true);
  const bodyId = useId();
  const order = useSessionInfo(state => state.order);
  const move = useSessionInfo(state => state.move);
  return <section aria-label={title} data-first-info-card={order[0] === id ? "true" : undefined} style={{ order: order.indexOf(id) }}
    onDragOver={event => { if (event.dataTransfer.types.includes("application/x-pi-info-card")) event.preventDefault(); }}
    onDrop={event => {
      const source = event.dataTransfer.getData("application/x-pi-info-card");
      if (source === "context" || source === "environment" || source === "usage") {
        event.preventDefault();
        move(source as SessionInfoCardId, id);
      }
    }}>
    <Panel className={`overview-card ${className}`}>
      <h2><Button type="button" variant="ghost" className="overview-card-toggle" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded(value => !value)}><span className="overview-card-title">{title}</span><IconChevronDown size={14} aria-hidden /></Button>
        <TooltipButton className="overview-card-grip" tooltip={title} ariaLabel={title} draggable
          onDragStart={event => { event.dataTransfer.setData("application/x-pi-info-card", id); event.dataTransfer.effectAllowed = "move"; }}
          onKeyDown={event => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const target = order[order.indexOf(id) + (event.key === "ArrowUp" ? -1 : 1)];
            if (target) move(id, target);
          }}>⠿</TooltipButton>
      </h2>
      <div id={bodyId} className="overview-card-body" hidden={!expanded}>{children}</div>
    </Panel>
  </section>;
}
