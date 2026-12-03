import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// Render the real closed picker: an Off value used to remove its only visible
// effort label, leaving the choice buried inside the model submenu.
const root = fileURLToPath(new URL("../../../", import.meta.url));
const { outputFiles } = await build({
  stdin: {
    contents: `
      import React from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { ComposerModelPicker } from "./apps/desktop/src/features/chat/composer/ComposerModelPicker.tsx";
      export function render(level, levels) {
        const controller = { open: false, setOpen() {}, setQuery() {}, setModelHighlight() {},
          modelListRef: { current: null }, thinkingMenuLevels: levels, allModelGroups: [],
          selectModel() {}, commitThinkingLevel() {} };
        return renderToStaticMarkup(React.createElement(ComposerModelPicker, {
          t: key => key, controller, modelLabel: "Test model", thinkingLabel: level,
          thinkingLevel: level, controlsBlocked: false, onCloseOtherMenus() {},
        }));
      }
    `,
    resolveDir: root,
    loader: "tsx",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  plugins: [{
    name: "isolated-app-state",
    setup(builder) {
      builder.onLoad({ filter: /\/stores\/app-store\.tsx?$/ }, () => ({
        contents: "export const useAppStore = select => select({providers: []}); useAppStore.getState = () => ({showToast(){}});",
        loader: "js",
      }));
    },
  }],
});
const renderedModule = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(renderedModule, renderedModule.exports, createRequire(import.meta.url));
const { render } = renderedModule.exports;

for (const level of ["off", "omit", "high"]) {
  test(`reasoning selector remains visible and separate from the model at ${level}`, () => {
    const html = render(level, ["omit", "off", "low", "high"]);
    assert.match(html, /composer-thinking-trigger/);
    assert.match(html, new RegExp(`chat.effortLevels.${level}`));
    assert.match(html, /aria-haspopup="menu"/);
  });
}

test("models without selectable reasoning do not offer an intensity selector", () => {
  assert.doesNotMatch(render("off", ["off"]), /composer-thinking-trigger/);
});
