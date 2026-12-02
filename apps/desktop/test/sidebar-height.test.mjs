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
  const recent = document.querySelector(".sidebar-session-group-body.standalone");
  const pinned = document.querySelector(".sidebar-session-group-body.pinned");
  const projects = document.querySelector(".sidebar-session-groups");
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
    pinned: pinned.clientHeight,
    recent: recent.clientHeight,
    recentCount: recent.querySelectorAll("[data-sidebar-session-row]").length,
    projectHeight: projects.clientHeight,
    project: pointFor('.sidebar-session-groups [data-sidebar-session-row="session-1"] .thread-item-main'),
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
  // Pagination counts mounted roots, not rows that fit in the viewport.
  // 19 fixture sessions - 1 pinned = 18 recent: first 10, then all 18.
  assert.equal((await inspect()).recentCount, 10);
  await evaluate(${JSON.stringify('document.querySelector(\'[data-action="recent-sessions-load-more"]\').click()')});
  const loaded = await inspect();
  assert.equal(loaded.recentCount, 18);
  assert.ok(loaded.project, JSON.stringify(loaded));

  const compactZoom = win.getContentSize()[1] / 490;
  wc.setZoomFactor(compactZoom);
  const compact = await inspect();
  assert.ok(Math.abs(compact.viewport - 490) <= 1, JSON.stringify(compact));
  assert.equal(compact.recentCount, 18);
  assert.ok(compact.project, "Project row clipped: " + JSON.stringify(compact));
  assert.ok(compact.recent < loaded.recent, JSON.stringify(compact));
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
  console.log(JSON.stringify({ compactViewport: compact.viewport, recentHeight: compact.recent, projectHeight: compact.projectHeight }));

  wc.setZoomFactor(3);
  const extreme = await inspect();
  assert.ok(extreme.outerOverflow > 0);
  assert.equal(extreme.outerScroll, "auto");
  await evaluate("document.querySelector('[data-nav=settings]').scrollIntoView()");
  assert.ok((await inspect()).settings);
  await evaluate("document.querySelector('.sidebar-session-groups').scrollIntoView()");
  assert.ok((await inspect()).project);

  wc.setZoomFactor(1);
  const restored = await inspect();
  assert.equal(restored.recentCount, loaded.recentCount);
  assert.equal(restored.recent, loaded.recent);
  assert.ok(restored.project);

  await evaluate("window.sidebarProbe.then((probe) => probe.showMorePins())");
  const roomyPins = await inspect();
  wc.setZoomFactor(compactZoom);
  const compactPins = await inspect();
  assert.ok(compactPins.pinned < roomyPins.pinned, JSON.stringify(compactPins));
  assert.ok(compactPins.project, JSON.stringify(compactPins));

  wc.setZoomFactor(1);
  await inspect();
  const nav = '[data-nav="new-task"]';
  assert.equal(await style(".sidebar", "width"), "264px");
  if (process.platform === "darwin") {
    assert.equal(await evaluate('document.querySelector("[data-nav=toggle-sidebar]").getBoundingClientRect().left'), 88);
  }
  assert.equal(await style(".sidebar", "border-right-width"), "1px");
  assert.equal(await style(".sidebar-body", "padding-left"), "10px");
  assert.equal(await style(nav, "height"), "26px");
  assert.equal(await style(nav, "border-radius"), "8px");
  assert.equal(await style(".sidebar-footer", "border-top-width"), "1px");
  assert.equal(await style(".footer-settings", "height"), "28px");
  const selectedFill = await style(nav, "background-color");
  assert.notEqual(selectedFill, "rgba(0, 0, 0, 0)", "New is selected on the empty page");
  await click('[data-fixture="conversation"]');
  assert.equal(await style(nav, "background-color"), "rgba(0, 0, 0, 0)");
  const row = '.sidebar-session-group-body.standalone [data-sidebar-session-row="session-1"]';
  const more = row + ' .thread-item-more';
  assert.equal(await evaluate('document.querySelector(' + JSON.stringify(row) + ').querySelectorAll(".thread-item-more").length'), 1);
  assert.equal(await style(row, "height"), "28px");
  assert.equal(await evaluate('document.querySelector(' + JSON.stringify(row + ' .thread-item-title') + ').getBoundingClientRect().left'), await evaluate('document.querySelector(".sidebar-primary-label").getBoundingClientRect().left'), "Session titles share the navigation text column");
  assert.equal(await style(more, "width"), "20px");
  assert.equal(await style(more, "border-radius"), "6px");
  assert.equal(await style(more, "opacity"), "1", "Current session always exposes its menu");
  assert.equal(await style(row, "background-color"), selectedFill);
  const restingMore = '.sidebar-session-group-body.standalone [data-sidebar-session-row="session-2"] .thread-item-more';
  assert.equal(await style(restingMore, "opacity"), "0");
  await evaluate('document.querySelector(' + JSON.stringify(restingMore) + ').focus()');
  assert.equal(await style(restingMore, "opacity"), "1", "Keyboard focus reveals the action");
  await evaluate('document.activeElement.blur()');
  assert.equal(await style(restingMore, "opacity"), "0");
  const hoverPoint = await evaluate('(() => { const r = document.querySelector(' + JSON.stringify(restingMore) + ').getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()');
  wc.sendInputEvent({ type: "mouseMove", ...hoverPoint });
  await inspect();
  assert.equal(await style(restingMore, "opacity"), "1", "Pointer hover reveals the action");
  wc.sendInputEvent({ type: "mouseMove", x: 1000, y: 10 });
  await click(nav);
  assert.equal(await style(nav, "background-color"), selectedFill, "New returns to selected hero state");
  await evaluate('document.querySelector("[data-nav=toggle-sidebar]").click()');
  await evaluate("new Promise(resolve => requestAnimationFrame(resolve))");
  assert.equal(await evaluate('document.querySelectorAll(".sidebar").length'), 0);
  assert.equal(await evaluate('document.querySelector("[data-nav=toggle-sidebar]").getAttribute("aria-expanded")'), "false");
  assert.equal(await style('[data-nav="toggle-sidebar"]', "width"), "28px");
  await evaluate('document.querySelector("[data-nav=toggle-sidebar]").click()');
  await inspect();
  assert.equal(await style(".sidebar", "width"), "264px");
  assert.equal(await evaluate('document.querySelector("[data-nav=toggle-sidebar]").getAttribute("aria-expanded")'), "true");
  // Emulate the OS preference through Chromium; no personal app profile is used.
  wc.debugger.attach("1.3");
  await wc.debugger.sendCommand("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await inspect();
  assert.equal(await style(nav, "transition-property"), "background-color, color, scale");
  const pressPoint = await evaluate('(() => { const r = document.querySelector("[data-nav=new-task]").getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()');
  wc.sendInputEvent({ type: "mouseMove", ...pressPoint });
  wc.sendInputEvent({ type: "mouseDown", button: "left", clickCount: 1, ...pressPoint });
  await inspect();
  assert.equal(await style(nav, "scale"), "0.97");
  wc.sendInputEvent({ type: "mouseUp", button: "left", clickCount: 1, ...pressPoint });
  await inspect();
  await click('[data-action="session-sort"]');
  assert.equal(await style('[role="menu"]', "animation-name"), "interface-menu-enter");
  assert.equal(await style('[role="menu"]', "animation-duration"), "0.155s");

  await wc.debugger.sendCommand("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await inspect();
  assert.equal(await style(nav, "scale"), "none");
  assert.equal(await style(nav, "transition-duration"), "0s");
  assert.equal(await style('[role="menu"]', "animation-name"), "none");
  assert.equal(await style(nav + " .icon-disc", "transition-duration"), "0s");
  wc.debugger.detach();
  await click('[data-action="session-sort"]');
  await evaluate('document.documentElement.dataset.theme = "dark"');
  await inspect();
  assert.equal(await style(nav, "background-color"), await style('.sidebar', '--ds-bg-active').then(value => {
    const hex = value.trim().slice(1);
    return 'rgb(' + [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ') + ')';
  }));
  console.log("Sidebar shell: geometry, empty selection, single overflow, focus/hover, collapse and reduced motion passed");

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
