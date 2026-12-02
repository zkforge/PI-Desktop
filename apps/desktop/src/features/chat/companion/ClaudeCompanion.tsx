/* Adapted from dsh-claude-desktop-theme (MIT; see ./LICENSE). */
import { useCallback, useEffect, useRef, useState } from "react";
import { CLAUDE_GROUND_Y, CLAUDE_IDLE } from "./claude-frames.ts";
import { claudePose, CLAUDE_REACTION_MS } from "./claude-motion.ts";

/**
 * Pixel companion on the empty-session composer. Appearing or a click plays
 * one laptop-typing reaction; busy clicks are ignored. Purely decorative: it
 * reads no session state and triggers no composer action.
 */
export function ClaudeCompanion() {
  const [elapsed, setElapsed] = useState<number | null>(null);
  // Read in the effect, not during render, so server rendering has no document.
  const [hidden, setHidden] = useState(false);
  const frame = useRef<number | null>(null);
  const reduced = useRef(false);
  const cancel = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  const play = useCallback(() => {
    if (frame.current !== null || document.hidden) return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    setElapsed(0);
    const tick = (now: number) => {
      const time = now - start;
      if (time >= (reduced.current ? 200 : CLAUDE_REACTION_MS)) {
        frame.current = null;
        setElapsed(null);
        return;
      }
      setElapsed(time);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);
  useEffect(() => {
    setHidden(document.hidden);
    play();
    const visibility = () => {
      setHidden(document.hidden);
      if (document.hidden) {
        cancel();
        setElapsed(null);
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancel();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [cancel, play]);
  const paths = (elapsed === null ? null : claudePose(elapsed, reduced.current)) ?? CLAUDE_IDLE;
  const blink = elapsed !== null && (reduced.current || elapsed < 150);
  return (
    <button
      type="button"
      className="composer-companion"
      aria-hidden="true"
      tabIndex={-1}
      data-paused={hidden || undefined}
      onClick={(event) => {
        event.stopPropagation();
        play();
      }}
    >
      <svg
        className="composer-companion-art"
        viewBox="-15 -13 52 37"
        width="52"
        height="37"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Keep the recorded ground line on the 24px seat. */}
        <g transform={`translate(0 ${24 - CLAUDE_GROUND_Y})`}>
          {/* The hand stays in front of the laptop. */}
          {[3, 0, 1, 2].map((index) => (
            <path
              key={index}
              className={["companion-body", "companion-shade", "companion-eyes", "companion-laptop"][index]}
              d={blink && index === 2 ? "M9 4h3v.5H9ZM23.5 4h3v.5h-3Z" : paths[index]}
            />
          ))}
        </g>
      </svg>
    </button>
  );
}

/** Coral pixel asterisk drawn before the empty-session greeting. */
export function GreetingMark() {
  return (
    <span className="hero-greeting-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24" shapeRendering="crispEdges">
        <path d={GREETING_MARK_PATH} />
      </svg>
    </span>
  );
}

/** The same asterisk, breathing in the 24px seat while a turn runs. */
export function WorkingMark() {
  return (
    <span className="working-indicator-mark turn-working-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" shapeRendering="crispEdges">
        <path d={GREETING_MARK_PATH} />
      </svg>
    </span>
  );
}

// Traced from the 44-device-pixel reference mark into a 24px box at @2x.
const GREETING_MARK_PATH = "M19.5 11.5L19.5 12L17.5 12L17.5 12.5L16 12.5L16 13L21.5 13L21.5 13.5L22.5 13.5L22.5 14L23 14L23 14.5L22.5 14.5L22.5 15L20 15L20 14.5L18 14.5L18 14L16 14L16 13.5L15.5 13.5L15.5 14.5L16 14.5L16 15L16.5 15L16.5 15.5L17.5 15.5L17.5 16L18 16L18 16.5L18.5 16.5L18.5 17L19 17L19 17.5L19.5 17.5L19.5 18L20 18L20 18.5L20.5 18.5L20.5 19.5L20 19.5L20 19L19 19L19 18.5L18.5 18.5L18.5 18L18 18L18 17.5L17.5 17.5L17.5 17L16.5 17L16.5 16.5L16 16.5L16 16L15.5 16L15.5 16.5L16 16.5L16 17.5L16.5 17.5L16.5 18L17 18L17 19L17.5 19L17.5 19.5L18 19.5L18 21L16.5 21L16.5 20.5L16 20.5L16 19.5L15.5 19.5L15.5 19L15 19L15 18.5L14.5 18.5L14.5 17.5L14 17.5L14 16.5L13.5 16.5L13.5 16L13 16L13 17.5L12.5 17.5L12.5 22.5L12 22.5L12 23L11.5 23L11.5 22.5L11 22.5L11 22L10.5 22L10.5 21.5L11 21.5L11 19L11.5 19L11.5 16.5L12 16.5L12 15.5L11 15.5L11 16L10.5 16L10.5 17L10 17L10 17.5L9.5 17.5L9.5 18.5L9 18.5L9 19L8.5 19L8.5 19.5L8 19.5L8 20L7.5 20L7.5 20.5L7 20.5L7 21L6 21L6 20L6.5 20L6.5 19.5L7 19.5L7 19L7.5 19L7.5 18L8 18L8 17.5L8.5 17.5L8.5 17L9 17L9 16.5L9.5 16.5L9.5 15.5L10 15.5L10 15L10.5 15L10.5 14.5L9.5 14.5L9.5 15L9 15L9 15.5L8 15.5L8 16L7.5 16L7.5 16.5L6.5 16.5L6.5 17L6 17L6 17.5L5 17.5L5 18L3.5 18L3.5 17L4 17L4 16.5L4.5 16.5L4.5 16L5.5 16L5.5 15.5L6 15.5L6 15L7 15L7 14.5L8 14.5L8 14L9 14L9 13.5L9.5 13.5L9.5 13L8 13L8 12.5L1.5 12.5L1.5 12L1 12L1 11.5L8 11.5L8 12L9.5 12L9.5 11L8.5 11L8.5 10.5L8 10.5L8 10L7 10L7 9.5L6.5 9.5L6.5 9L5.5 9L5.5 8.5L5 8.5L5 8L4 8L4 7.5L3.5 7.5L3.5 7L3 7L3 5.5L3.5 5.5L3.5 5L4 5L4 5.5L5 5.5L5 6L5.5 6L5.5 6.5L6 6.5L6 7L7 7L7 7.5L7.5 7.5L7.5 8L8 8L8 8.5L8.5 8.5L8.5 9L9.5 9L9.5 8.5L9 8.5L9 7.5L8.5 7.5L8.5 6.5L8 6.5L8 5.5L7.5 5.5L7.5 4.5L7 4.5L7 4L6.5 4L6.5 3L6 3L6 2L6.5 2L6.5 1.5L7 1.5L7 1L8 1L8 1.5L8.5 1.5L8.5 2L9 2L9 3.5L9.5 3.5L9.5 4.5L10 4.5L10 5.5L10.5 5.5L10.5 6.5L11 6.5L11 7.5L11.5 7.5L11.5 8.5L12 8.5L12 9.5L12.5 9.5L12.5 4.5L13 4.5L13 2L13.5 2L13.5 1.5L14.5 1.5L14.5 2L15 2L15 2.5L14.5 2.5L14.5 5L14 5L14 7.5L13.5 7.5L13.5 8.5L14.5 8.5L14.5 8L15 8L15 7L15.5 7L15.5 6.5L16 6.5L16 6L16.5 6L16.5 5.5L17 5.5L17 4.5L17.5 4.5L17.5 4L18 4L18 3.5L19.5 3.5L19.5 4L20 4L20 5L19.5 5L19.5 6L19 6L19 6.5L18.5 6.5L18.5 7.5L18 7.5L18 8L17.5 8L17.5 8.5L17 8.5L17 9.5L16.5 9.5L16.5 10L16 10L16 11L16.5 11L16.5 10.5L18.5 10.5L18.5 10L21.5 10L21.5 9.5L22 9.5L22 10L23 10L23 10.5L22.5 10.5L22.5 11L22 11L22 11.5Z";
