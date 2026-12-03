import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const { claudePose, CLAUDE_REACTION_MS } = await import("../src/features/chat/companion/claude-motion.ts");
const { CLAUDE_FRAMES, CLAUDE_TRACK } = await import("../src/features/chat/companion/claude-frames.ts");
const read = (path) => readFile(new URL(`../src/${path}`, import.meta.url), "utf8");

test("companion reaction rests, plays recorded 50ms poses, then rests again", () => {
  assert.equal(CLAUDE_REACTION_MS, 250 + CLAUDE_TRACK.length * 50);
  assert.equal(claudePose(0), null, "lead-in keeps the idle pose");
  assert.equal(claudePose(249), null);
  assert.equal(claudePose(250), CLAUDE_FRAMES[CLAUDE_TRACK[0]]);
  assert.equal(claudePose(300), CLAUDE_FRAMES[CLAUDE_TRACK[1]]);
  assert.equal(claudePose(CLAUDE_REACTION_MS), null, "playback ends on the idle pose");
  assert.equal(claudePose(400, true), null, "reduced motion never moves");
});

test("companion and greeting mark render only on the empty-session surfaces", async () => {
  const composer = await read("components/Composer.tsx");
  assert.match(
    composer,
    /variant === "home" \? <div className="composer-companion-seat"><ClaudeCompanion \/><\/div> : null/,
  );
  const surface = await read("components/ChatSurface.tsx");
  assert.match(surface, /<h1>\s*<GreetingMark \/>/);
  const css = await read("styles/companion.css");
  assert.match(css, /\.composer-companion \{[^}]*pointer-events: auto;/);
  assert.match(css, /\.hero-greeting-mark \{[^}]*color: var\(--companion-coral\);/);
});
