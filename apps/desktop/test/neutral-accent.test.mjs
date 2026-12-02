import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";

const stylesSource = await loadStyles();
const recentSource = await readFile(
  new URL("../src/lib/recent-projects.ts", import.meta.url),
  "utf8",
);

test("the action accent stays neutral and selection has a separate blue", () => {
  assert.doesNotMatch(stylesSource, /--blue-\d+/);
  assert.doesNotMatch(stylesSource, /#0285ff/i);
  assert.doesNotMatch(stylesSource, /#339cff/i);
  assert.doesNotMatch(stylesSource, /#99ceff/i);
  assert.doesNotMatch(stylesSource, /#e5f3ff/i);

  const dark = stylesSource.match(/^:root,\n:root\[data-theme="dark"\] \{([^}]*)\}/m)?.[1] ?? "";
  const light = stylesSource.match(/^:root\[data-theme="light"\] \{([^}]*)\}/m)?.[1] ?? "";
  assert.match(dark, /--ds-accent:\s*#e8e8e6;/);
  assert.match(dark, /--ds-accent-hover:\s*#ffffff;/);
  assert.match(dark, /--ds-accent-soft:\s*#afafaf;/);
  assert.match(light, /--ds-accent:\s*#1f1f1d;/);
  assert.match(light, /--ds-accent-hover:\s*#303030;/);
  assert.match(light, /--ds-accent-soft:\s*#5d5d5d;/);
  assert.match(dark, /--ds-selection-accent:\s*#789be3;/);
  assert.match(light, /--ds-selection-accent:\s*#4b76ce;/);
  for (const palette of [light, dark]) {
    assert.match(palette, /--ds-focus:\s*var\(--ds-selection-accent\);/);
  }
});

test("project color dots stay on the gray ladder", () => {
  assert.doesNotMatch(recentSource, /#0285ff/i);
  assert.doesNotMatch(recentSource, /#7c5cff/i);
  const match = recentSource.match(/const COLORS = \[([^\]]+)\]/);
  assert.ok(match, "COLORS array missing");
  const hexes = match[1].match(/#[0-9a-fA-F]{6}/g) ?? [];
  assert.equal(hexes.length, 6);
  for (const hex of hexes) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    // Near-gray: channels stay close and out of the blue brand range.
    assert.ok(Math.abs(r - g) <= 8 && Math.abs(g - b) <= 8, hex);
    assert.ok(b <= r + 8, `blue-leaning ${hex}`);
  }
});
