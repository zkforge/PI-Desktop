import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";
const styles = await loadStyles();
const picker = await readFile(new URL("../src/features/chat/composer/ComposerModelPicker.tsx", import.meta.url), "utf8");
test("composer stays on one line and truncates only the model name", () => {
  assert.match(styles, /\.composer-toolbar\s*\{[^}]*flex-wrap: nowrap;/);
  assert.match(styles, /\.composer-model-thinking-model\s*\{[^}]*text-overflow: ellipsis;[^}]*white-space: nowrap;/);
  assert.match(styles, /\.composer-model-thinking-level\s*\{[^}]*flex-shrink: 0;/);
  assert.doesNotMatch(styles, /\.composer-model-thinking-level\s*\{[^}]*display: none/);
  assert.match(picker, /aria-haspopup="menu"/);
  assert.match(picker, /aria-expanded=\{open\}/);
});

test("responsive controls retain the accessible model name and effort", () => {
  assert.match(picker, /ariaLabel=\{`\$\{t\("chat\.model"\)\}: \$\{modelLabel\}\./);
  assert.match(picker, /className="composer-model-thinking-model"/);
  assert.match(picker, /className="composer-model-thinking-level" data-effort=\{thinkingLevel\}/);
  assert.doesNotMatch(picker, /IconBot|IconChevronDown/);
});
