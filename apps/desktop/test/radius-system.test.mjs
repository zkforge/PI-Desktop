import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const tokens = await readFile(
  new URL("../src/styles/tokens.css", import.meta.url),
  "utf8",
);
const uiKit = await readFile(
  new URL("../src/styles/ui-kit.css", import.meta.url),
  "utf8",
);

test("fixed radii follow the height-based desktop scale", () => {
  const expected = [
    ["composer", 13],
    ["swatch", 3],
    ["progress", 2],
    ["3xs", 3],
    ["2xs", 6],
    ["xs", 6],
    ["sm", 8],
    ["md", 8],
    ["md-plus", 12],
    ["lg", 12],
    ["lg-plus", 12],
    ["xl", 12],
    ["2xl", 12],
  ];

  for (const [name, value] of expected) {
    assert.match(tokens, new RegExp(`--radius-${name}:\\s*${value}px;`));
  }

  assert.match(tokens, /--radius-full:\s*9999px;/);
  assert.match(tokens, /--radius-round:\s*50%;/);
  assert.match(tokens, /--ds-composer-radius:\s*var\(--radius-composer\);/);
  assert.match(tokens, /--ds-composer-radius-lg:\s*var\(--radius-composer\);/);
});

test("shared compact controls are rounded rectangles while badges stay pills", () => {
  assert.match(
    uiKit,
    /\.field-input,[\s\S]*?\.field-textarea\s*\{[\s\S]*?border-radius:\s*var\(--radius-sm\);/,
  );
  assert.match(uiKit, /\.btn\s*\{[\s\S]*?border-radius:\s*var\(--radius-sm\);/);
  assert.match(uiKit, /\.badge\s*\{[\s\S]*?border-radius:\s*var\(--radius-full\);/);
});
