import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";

const styles = await loadStyles();

test("work panel uses a quiet light-theme inset surface", () => {
  // The light inset and its raised strips are tokens, not literals pinned by a
  // `:root[data-theme="light"]` override, so a contributed theme can move them
  // (D418). A literal here would put the dock out of every theme's reach.
  assert.match(styles, /--ds-bg-dock:\s*var\(--ds-bg-inset\)/);
  assert.match(styles, /--ds-bg-dock-raised:\s*var\(--ds-bg-elevated\)/);
  assert.match(styles, /\.work-panel\s*\{[\s\S]*?background:\s*var\(--ds-bg-dock\)/);
  assert.match(
    styles,
    /\.work-panel-header\s*\{[\s\S]*?background:\s*var\(--ds-bg-dock-raised\)/,
  );
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.work-panel\s*\{/);
  assert.match(
    styles,
    /\.work-panel-tab-strip\s*\{[\s\S]*?display:\s*flex/,
  );
  assert.match(
    styles,
    /\.work-panel-launcher-row:hover\s*\{[\s\S]*?background:\s*var\(--ds-bg-hover\)/,
  );
});

test("work panel interactive rows ease hover fills with motion tokens", () => {
  for (const selector of [
    ".file-tree-row",
    ".review-change-card-header",
    ".work-panel-resize",
    ".work-browser-url input",
  ]) {
    const re = new RegExp(
      `${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{[\\s\\S]*?transition:[\\s\\S]*?var\\(--motion-duration-fast\\)`,
    );
    assert.match(styles, re, `${selector} should transition with motion tokens`);
  }
});

test("button press feedback uses paint without scaling the control", () => {
  for (const selector of [
    ".btn",
    ".icon-btn",
    ".send-btn",
    ".stop-btn",
    ".title-nav-btn",
    ".nav-item",
    ".copy-btn",
    ".sidebar-toolbar-button",
    ".sidebar-session-group-add",
  ]) {
    const escaped = selector.replace(".", "\\.");
    const pattern = new RegExp(
      `${escaped}\\s*\\{[^}]*background var\\(--motion-duration-fast\\) var\\(--motion-ease-color\\)`,
    );
    assert.match(styles, pattern, `${selector} should ease the background color`);
  }
  assert.doesNotMatch(styles, /:active:not\(:disabled\)[^{]*\{[^}]*scale\(/);
});

test("settings and form controls gain light-theme surfaces", () => {
  // D297: fields are filled wells from the shared tile tokens in both themes,
  // with no per-theme hex override and no stroke. Focus raises the fill.
  const field = styles.match(/\.field-input,\n\.field-select,\n\.field-textarea\s*\{[^}]*\}/)?.[0] ?? "";
  assert.match(field, /border:\s*0/);
  assert.match(field, /background:\s*var\(--ds-tile-hover\)/);
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.field-input/);
  assert.match(
    styles,
    /\.field-input:focus,\n\.field-select:focus,\n\.field-textarea:focus\s*\{[^}]*background:\s*var\(--ds-raised\)/,
  );
  assert.match(styles, /\.settings-toggle\.on \.settings-toggle-thumb\s*\{[^}]*background:\s*var\(--ds-switch-knob-on\)/);
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.settings-toggle\.on\s+\.settings-toggle-thumb\s*\{[^}]*background:/);
  // D297: the segment track and keycaps come from the shared tile/raised
  // tokens, so they need no per-theme override and carry no stroke.
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.settings-segment\s*\{/);
  assert.match(styles, /\.settings-segment\s*\{[^}]*border-radius:\s*var\(--radius-full\)[^}]*background:\s*color-mix/);
  assert.doesNotMatch(styles, /\.settings-segment\s*\{[^}]*box-shadow/);
  assert.match(
    styles,
    /\.settings-segment-item\.active\s*\{[^}]*background:\s*var\(--ds-raised\)[^}]*box-shadow:\s*var\(--ds-raised-shadow\)/,
  );
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.shortcut-keybinding\s+kbd/);
  assert.match(
    styles,
    /\.shortcut-keybinding kbd\s*\{[^}]*background:\s*var\(--ds-raised\)[^}]*box-shadow:\s*var\(--ds-raised-shadow\)/,
  );
  assert.doesNotMatch(styles, /\.shortcut-keybinding kbd\s*\{[^}]*border:/);
  // The dialog scrim is a token now (issue #341). Its light value used to sit as
  // a literal inside a `:root[data-theme="light"]` override, which raised
  // specificity above the base rule *and* skipped the variable; the lighter
  // light veil now lives in the light token block, so a theme can move it.
  assert.match(
    styles,
    /:root\[data-theme="light"\][\s\S]*?--ds-scrim:\s*rgba\(0, 0, 0, 0\.35\)/,
  );
  assert.match(styles, /\.overlay\s*\{[^}]*background:\s*var\(--ds-scrim\)/);
  assert.doesNotMatch(styles, /:root\[data-theme="light"\]\s+\.overlay\s*\{/);
});

test("switch on-track outranks the per-theme off-track", () => {
  /*
    A `:root[data-theme="light"] .settings-toggle` background declaration scores
    (0,3,0) and out-specifies `.settings-toggle.on` at (0,2,0), which strands the
    light theme on the pale off fill so only the knob slides. Off-track colours
    therefore live in the theme token blocks, not on this selector.
  */
  assert.doesNotMatch(
    styles,
    /:root\[data-theme="(light|dark)"\]\s+\.settings-toggle\s*\{[^}]*background:/,
  );
  assert.match(
    styles,
    /\.settings-toggle\s*\{[^}]*background:\s*var\(--ds-switch-track-off\)/,
  );
  assert.match(
    styles,
    /\.settings-toggle\.on\s*\{[^}]*background:\s*var\(--ds-accent\)/,
  );
  // D297: the off track is a fill alone; no inset ring on either state. Focus
  // is the only ring, and it sits outside the track.
  assert.doesNotMatch(styles, /\.settings-toggle(\.on)?\s*\{[^}]*inset 0 0 0 1px/);
  assert.match(
    styles,
    /\.settings-toggle:focus-visible,\n\.settings-toggle\.on:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--ds-focus\)[^}]*outline-offset:\s*2px/,
  );
  // Both themes must define the switch tokens, or one falls back to nothing.
  for (const token of [
    "--ds-switch-track-off",
    "--ds-switch-track-off-hover",
    "--ds-switch-knob-off",
    "--ds-switch-knob-on",
  ]) {
    const defs = styles.match(new RegExp(`^\\s*${token}:`, "gm")) ?? [];
    assert.equal(defs.length, 2, `${token} should be defined in both themes`);
  }
});
