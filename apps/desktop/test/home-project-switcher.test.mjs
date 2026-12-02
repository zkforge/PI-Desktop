import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const [chatSurface, switcher, styles] = await Promise.all([
  read("../src/components/ChatSurface.tsx"),
  read("../src/components/HomeProjectSwitcher.tsx"),
  loadStyles(),
]);

test("empty-home project name opens a switcher instead of the folder picker", () => {
  assert.match(chatSurface, /<HomeProjectSwitcher/);
  assert.match(chatSurface, /name=\{heroProject\}/);
  const emptyStart = chatSurface.indexOf('data-testid="home-empty"');
  const emptyEnd = chatSurface.indexOf("<SessionPane", emptyStart);
  const emptyBlock = chatSurface.slice(emptyStart, emptyEnd);
  assert.doesNotMatch(emptyBlock, /onClick=\{\(\) => void openProject\(\)\}/);
  assert.match(emptyBlock, /<HomeProjectSwitcher[\s\S]*\/>/);
});

test("home project switcher lists sidebar projects and can clone a git repo", () => {
  assert.match(switcher, /<AnchoredMenu/);
  assert.match(switcher, /listSwitcherProjects/);
  assert.match(switcher, /project\.searchPlaceholder/);
  assert.match(switcher, /newSession\(\{ projectPath: nextPath \}\)/);
  assert.match(switcher, /cloneProject/);
  assert.match(switcher, /parseGitCloneUrl/);
  assert.match(switcher, /project\.clone/);
  assert.match(switcher, /project\.open/);
  assert.match(switcher, /await openProject\(\)/);
  assert.doesNotMatch(switcher, /nav\.newProject/);
  assert.match(switcher, /data-testid="home-project-switcher"/);
  assert.match(switcher, /aria-haspopup="menu"/);
  assert.match(switcher, /initialFocus="input"/);
});

test("home project switcher guards project operations before React rerenders", () => {
  assert.match(switcher, /const busyRef = useRef\(false\)/);
  assert.match(switcher, /if \(busy \|\| busyRef\.current\) return;/);
  assert.match(switcher, /busyRef\.current = true;\s*setBusy\(true\)/);
  assert.match(switcher, /busyRef\.current = false;\s*setBusy\(false\)/);
});

test("home project switcher is a fixed portaled menu led by the status-row chip", () => {
  assert.match(
    styles,
    /\.composer-toolbar \.project-underline \{[^}]*display: flex;/,
  );
  assert.match(
    styles,
    /\.home-project-switcher-menu \{[\s\S]*?position:\s*fixed;/,
  );
  assert.match(
    styles,
    /\.home-project-switcher-menu\.is-open \{[\s\S]*?visibility:\s*visible;/,
  );
});

test("home project switcher trigger is a folder and truncated name without a chevron", () => {
  assert.match(
    switcher,
    /<span className="project-underline-name">\{name\}<\/span>\s*<\/button>/,
  );
  assert.doesNotMatch(switcher, /project-underline-chevron/);
  assert.match(
    styles,
    /\.composer-toolbar \.project-underline-name \{[^}]*text-overflow: ellipsis;/,
  );
  assert.match(
    styles,
    /max-width: clamp\(100px, 24cqw, 240px\)/,
  );
});

test("home project switcher lists No project first; a temporary home keeps its scope chip (#2455)", () => {
  assert.match(switcher, /key: TEMPORARY_KEY, name: temporaryLabel/);
  assert.match(switcher, /if \(project\.temporary\) return selectTemporary\(\);/);
  assert.match(switcher, /await newSession\(\{ projectPath: null \}\)/);
  // The existing scope switcher remains available in the status row.
  assert.doesNotMatch(switcher, /home-project-chip/);
  assert.doesNotMatch(styles, /home-project-chip/);
  assert.match(chatSurface, /<HomeProjectSwitcher temporary name=\{t\("chat\.temporaryScope"\)\} \/>/);
  assert.match(chatSurface, /t\("chat\.emptyTitleTemporaryScoped", \{ scope: marker \}\)/);
});
