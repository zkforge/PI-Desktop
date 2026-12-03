import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { slotSsr } from "./helpers/slot-ssr.mjs";
import { composerToolbar } from "./helpers/composer-toolbar.mjs";
const read = path => readFile(new URL(`../src/${path}`, import.meta.url), "utf8");

test("submit slot renders return, disabled return, and ring-stop states", async t => {
  const ssr = await slotSsr(t);
  for (const [props, glyph, disabled] of [
    [{ hasDraftContent: false }, "send", true],
    [{ hasDraftContent: true, value: "Hello" }, "send", false],
    [{ runActive: true, hasDraftContent: false }, "stop", false],
    [{ runActive: true, hasDraftContent: true, value: "Queue this" }, "send", false],
  ]) {
    const html = (await composerToolbar(t, ssr, props))();
    const button = html.match(/<button[^>]*class="(?:send|stop)-btn"[\s\S]*?<\/button>/)?.[0];
    assert.ok(button);
    assert.match(button, new RegExp(`data-composer-glyph="${glyph}"`));
    assert.equal(/disabled=""/.test(button), disabled);
    assert.match(button, /aria-label=/);
    if (glyph === "stop") { assert.match(button, /<circle/); assert.match(button, /<rect/); }
    else assert.match(button, /<path/);
  }
});

test("all anchored composer pickers request upward placement with a four pixel gap", async () => {
  for (const path of ["ComposerModePicker", "ComposerPermissionPicker", "ComposerModelPicker"]) {
    const source = await read(`features/chat/composer/${path}.tsx`);
    assert.match(source, /side="top"\s+gap=\{4\}/);
    assert.match(source, /aria-expanded=/);
  }
  assert.match(await read("components/ComposerAutocomplete.tsx"), /side="top"\s+gap=\{4\}/);
  assert.match(await read("components/HomeProjectSwitcher.tsx"), /side="top"\s+gap=\{4\}/);
});

test("hero mark and companion seats keep their geometry and only home owns the companion", async () => {
  const composer = await read("components/Composer.tsx");
  const home = await read("components/ChatSurface.tsx");
  const css = await read("styles/composer-layout.css");
  // Artwork in both seats is covered by empty-session-companion.test.mjs.
  assert.match(composer, /variant === "home" \? <div className="composer-companion-seat">/);
  assert.match(home, /<GreetingMark \/>/);
  assert.doesNotMatch(home, /HomeMascotLogo/);
  assert.match(css, /\.empty-hero\s*\{[^}]*align-items: flex-start;[^}]*text-align: left;/);
  assert.match(css, /\.hero-greeting-mark\s*\{[^}]*width: 24px;[^}]*height: 24px;/);
  assert.match(css, /\.composer-companion-seat\s*\{[^}]*width: 36px;[^}]*height: 24px;[^}]*right: 9px;[^}]*bottom: 100%;[^}]*pointer-events: none;/);
});
