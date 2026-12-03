import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";
import { repositoryRoot, resolveElectronBinary } from "../../../scripts/e2e/boot.mjs";

const root = repositoryRoot();
const desktop = join(root, "apps/desktop");
const run = promisify(execFile);

const inspectSidebar = async () => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const body = document.querySelector(".sidebar-body");
  const list = document.querySelector(".sidebar-status-groups");
  if (!body || !list) return { sidebar: false };
  const pointFor = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    return element.contains(document.elementFromPoint(x, y)) ? { x, y } : null;
  };
  return {
    viewport: innerHeight,
    listHeight: list.clientHeight,
    listCount: list.querySelectorAll("[data-sidebar-session-row]").length,
    groupCount: list.querySelectorAll("[data-sidebar-session-section]").length,
    project: pointFor('.sidebar-status-groups [data-sidebar-session-row="session-1"] .thread-item-main'),
    settings: pointFor('[data-nav="settings"]'),
    outerOverflow: body.scrollHeight - body.clientHeight,
    outerScroll: getComputedStyle(body).overflowY,
  };
};

test("sidebar keeps project sessions and Settings reachable after loading more and zooming", {
  skip: process.platform === "linux" && !process.env.DISPLAY && "Electron requires a display",
}, async (t) => {
  const temp = await mkdtemp(join(tmpdir(), "pi-sidebar-height-"));
  try {
    await build({
      configFile: false,
      root: desktop,
      base: "./",
      logLevel: "error",
      plugins: [tailwindcss()],
      esbuild: { jsx: "automatic" },
      resolve: {
        alias: [
          { find: /^@pi-desktop\/shared$/, replacement: join(root, "packages/shared/src/index.ts") },
          { find: /^@pi-desktop\/i18n$/, replacement: join(root, "packages/i18n/src/index.ts") },
        ],
      },
      build: {
        outDir: temp,
        target: "esnext",
        cssCodeSplit: false,
        rollupOptions: {
          input: join(desktop, "test/fixtures/sidebar-height.tsx"),
          output: {
            format: "iife",
            inlineDynamicImports: true,
            entryFileNames: "sidebar.js",
            assetFileNames: "assets/[name][extname]",
          },
        },
      },
    });
    await writeFile(join(temp, "index.html"), `<!doctype html>
      <html lang="en" data-theme="light" data-platform="${process.platform}" style="--ds-traffic-light-edge: 76px"><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:">
      <link rel="stylesheet" href="assets/style.css"><div id="root"></div><script defer src="sidebar.js"></script>`);
    await writeFile(join(temp, "main.cjs"), `
const assert = require("node:assert/strict");
const { app, BrowserWindow } = require("electron");
const { join } = require("node:path");
app.setPath("userData", join(__dirname, "profile"));
app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false, width: 1040, height: 720, useContentSize: true,
    webPreferences: { sandbox: true, backgroundThrottling: false },
  });
  const wc = win.webContents;
  const evaluate = (code) => wc.executeJavaScript(code);
  const inspect = () => evaluate(${JSON.stringify(`(${inspectSidebar})()`)});
  const style = (selector, property) => evaluate('(() => { const el = document.querySelector(' + JSON.stringify(selector) + '); el.getAnimations().forEach(a => a.finish()); return getComputedStyle(el).getPropertyValue(' + JSON.stringify(property) + '); })()');
  const click = async (selector) => {
    await evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');
    await inspect();
  };

  await win.loadFile(join(__dirname, "index.html"));
  await evaluate("window.sidebarProbe.then(() => true)");
  // All sent sessions belong to the selected view, including pinned ones.
  assert.equal((await inspect()).listCount, 10);
  await click('.sidebar-load-more');
  const loaded = await inspect();
  assert.equal(loaded.listCount, 19);
  assert.ok(loaded.project, JSON.stringify(loaded));
  assert.equal(loaded.groupCount, 3, "Status view has idle, working and input groups");

  await click('[data-action="session-sort"]');
  await click('[data-action="group-project"]');
  assert.equal((await inspect()).groupCount, 2, "Projects have separate groups");
  assert.equal((await inspect()).listCount, 19);
  await click('[data-sidebar-session-section="project:/fixture/project"] .sidebar-status-toggle');
  assert.equal((await inspect()).listCount, 5, "Collapsing one project keeps the other visible");
  await click('[data-sidebar-session-section="project:/fixture/project"] .sidebar-status-toggle');
  assert.equal((await inspect()).listCount, 19);
  await click('[data-action="session-sort"]');
  await click('[data-action="group-status"]');
  assert.equal((await inspect()).groupCount, 3);
  assert.equal((await inspect()).listCount, 19);

  const compactZoom = win.getContentSize()[1] / 490;
  wc.setZoomFactor(compactZoom);
  const compact = await inspect();
  assert.ok(Math.abs(compact.viewport - 490) <= 1, JSON.stringify(compact));
  assert.equal(compact.listCount, 19);
  assert.ok(compact.project, "Session row clipped: " + JSON.stringify(compact));
  assert.ok(compact.listHeight < loaded.listHeight, JSON.stringify(compact));
  assert.ok(compact.settings, JSON.stringify(compact));
  const point = {
    x: Math.round(compact.project.x * wc.getZoomFactor()),
    y: Math.round(compact.project.y * wc.getZoomFactor()),
    button: "left", clickCount: 1,
  };
  wc.sendInputEvent({ type: "mouseDown", ...point });
  wc.sendInputEvent({ type: "mouseUp", ...point });
  await inspect();
  assert.deepEqual(await evaluate("window.sidebarProbe.then(({ calls }) => calls)"), ["session-1"]);

  wc.setZoomFactor(3);
  await evaluate("document.querySelector('[data-nav=settings]').scrollIntoView()");
  assert.ok((await inspect()).settings, "Settings remains reachable at extreme zoom");
  wc.setZoomFactor(1);
  const restored = await inspect();
  assert.equal(restored.listCount, loaded.listCount);
  assert.equal(restored.listHeight, loaded.listHeight);

  const nav = '[data-nav="new-task"]';
  assert.equal(await style(".sidebar", "width"), "254px");
  assert.equal(await style(".sidebar", "border-right-width"), "1px");
  assert.equal(await style(".sidebar-body", "padding-left"), "10px");
  assert.equal(await style(nav, "height"), "32px");
  assert.equal(await style(nav, "border-radius"), "8px");
  assert.equal(await style(".sidebar-footer", "border-top-width"), "1px");
  assert.equal(await style(".footer-settings", "height"), "32px");
  assert.equal(await evaluate('document.querySelector(".footer-settings").getBoundingClientRect().width'),
    await evaluate('document.querySelector(".sidebar-footer").getBoundingClientRect().width'), "Settings spans the footer");
  assert.equal(await evaluate('document.querySelectorAll(".footer-build").length'), 0, "No footer version label");
  const selectedFill = await style(nav, "background-color");
  assert.notEqual(selectedFill, "rgba(0, 0, 0, 0)");
  await click('[data-fixture="conversation"]');
  assert.equal(await style(nav, "background-color"), "rgba(0, 0, 0, 0)");
  const row = '.sidebar-status-groups [data-sidebar-session-row="session-1"]';
  const more = row + ' .thread-item-more';
  assert.equal(await evaluate('document.querySelector(' + JSON.stringify(row) + ').querySelectorAll(".thread-item-more").length'), 1);
  assert.equal(await style(row, "height"), "28px");
  assert.equal(await style(more, "opacity"), "1", "Current session exposes its menu");
  assert.equal(await style(row, "background-color"), selectedFill);
  const restingMore = '.sidebar-status-groups [data-sidebar-session-row="session-2"] .thread-item-more';
  assert.equal(await style(restingMore, "opacity"), "0");
  await evaluate('document.querySelector(' + JSON.stringify(restingMore) + ').focus()');
  assert.equal(await style(restingMore, "opacity"), "1", "Keyboard focus reveals the action");
  await evaluate('document.activeElement.blur()');
  assert.equal(await style(restingMore, "opacity"), "0");
  await click(nav);
  assert.equal(await style(nav, "background-color"), selectedFill);
  await click('[data-nav="toggle-sidebar"]');
  await evaluate("new Promise(resolve => requestAnimationFrame(resolve))");
  assert.equal(await evaluate('document.querySelectorAll(".sidebar").length'), 0);
  assert.equal(await evaluate('document.querySelector("[data-nav=toggle-sidebar]").getAttribute("aria-expanded")'), "false");
  await click('[data-nav="toggle-sidebar"]');
  assert.equal(await style(".sidebar", "width"), "254px");

  wc.debugger.attach("1.3");
  await wc.debugger.sendCommand("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await inspect();
  assert.equal(await style(nav, "transition-duration"), "0s");
  await click('[data-action="session-sort"]');
  assert.equal(await style('[role="menu"]', "animation-name"), "none");
  wc.debugger.detach();
  console.log("Sidebar: pagination, project/status switching, collapse, zoom, full-width Settings, selection and reduced motion passed");

}).then(() => app.exit(0), (error) => { console.error(error); app.exit(1); });
`);
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    const { stdout } = await run(resolveElectronBinary(root).electronBinary, [join(temp, "main.cjs")], {
      env, timeout: 30_000,
    });
    t.diagnostic(stdout.trim());
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
