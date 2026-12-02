import type { UiMessage } from "@pi-desktop/shared";
import { type RefObject, useLayoutEffect, useRef } from "react";
import { getSessionMessageSnapshot } from "../../../../lib/session-transcript-updates";

export function useLiveMessageEntrance(
  surfaceRef: RefObject<HTMLDivElement | null>,
  sessionId: string | undefined,
  messages: UiMessage[],
  visible: boolean,
) {
  const previous = useRef<{ sessionId: typeof sessionId; messages: UiMessage[]; visible: boolean }>(null);
  const pending = useRef(new Set<string>());

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    return () => {
      for (const bubble of surface.querySelectorAll("[data-live-message-enter]")) {
        bubble.removeAttribute("data-live-message-enter");
      }
    };
  }, [surfaceRef, sessionId, visible]);

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { sessionId, messages, visible };
    const ids = pending.current;
    const surface = surfaceRef.current;
    if (!surface || !visible || !sessionId || !before?.visible || before.sessionId !== sessionId) {
      ids.clear();
      return;
    }

    // Only registered live appends qualify. Loaded pages start new snapshots,
    // and streaming replacements keep their original position.
    const snapshot = getSessionMessageSnapshot(messages);
    const prior = getSessionMessageSnapshot(before.messages);
    if (prior.owner !== snapshot.owner || snapshot.appendStart === undefined) ids.clear();
    if (prior.owner === snapshot.owner && snapshot.appendStart !== undefined) {
      for (let index = Math.max(before.messages.length, snapshot.appendStart); index < messages.length; index++) {
        const message = messages[index];
        if (message.role === "user" || (message.role === "assistant" && !message.parentToolCallId)) {
          ids.add(message.id);
        }
      }
    }
    if (!ids.size) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ids.clear();
      return;
    }

    // The pane can commit an older projection while React defers its rows.
    // Consume each id on the commit that reaches it, even if it has no bubble.
    const paneSelector = `.session-pane[data-session-pane="${CSS.escape(sessionId)}"][data-visible="true"]`;
    const observer = new MutationObserver(apply);
    function apply() {
      const content = surface?.querySelector(`${paneSelector} .thread-content`);
      const tailId = content?.getAttribute("data-live-message-tail");
      if (tailId == null) ids.clear();
      const tailPosition = tailId ? (snapshot.positions.get(tailId) ?? -1) : -1;
      for (const id of ids) {
        const position = snapshot.positions.get(id);
        if (position === undefined || position <= tailPosition) {
          ids.delete(id);
          const row = content?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`);
          const bubble = row?.matches(".assistant-turn-fragment")
            ? row
            : row?.querySelector<HTMLElement>(":scope > .message-col > .message-bubble");
          if (bubble) {
            bubble.setAttribute("data-live-message-enter", "");
            const clear = (event: AnimationEvent) => {
              if (event.target !== bubble || event.animationName !== "live-message-enter") return;
              bubble.removeAttribute("data-live-message-enter");
              bubble.removeEventListener("animationend", clear);
              bubble.removeEventListener("animationcancel", clear);
            };
            bubble.addEventListener("animationend", clear);
            bubble.addEventListener("animationcancel", clear);
          }
        }
      }
      if (!ids.size) observer.disconnect();
    }
    observer.observe(surface, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-live-message-tail"] });
    apply();
    return () => observer.disconnect();
  }, [surfaceRef, sessionId, messages, visible]);
}
