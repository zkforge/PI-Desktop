import assert from "node:assert/strict";
import test from "node:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadStyles } from "./helpers/styles.mjs";

const root = resolve(import.meta.dirname, "../../..");
const { build } = createRequire(join(root, "packages/agent-runtime/package.json"))("esbuild");
const fixture = String.raw`
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { catalogs } from "@pi-desktop/i18n";
import { ConversationTopbar } from "./apps/desktop/src/components/ConversationTopbar";
import { Markdown } from "./apps/desktop/src/components/Markdown";
import { TurnProcess } from "./apps/desktop/src/features/chat/transcript/TurnProcess";
import { MessageMeta } from "./apps/desktop/src/features/chat/transcript/shared";
import { WorkingIndicator } from "./apps/desktop/src/features/chat/transcript/ActivityGroup";
import { useAppStore } from "./apps/desktop/src/stores/app-store";
(async () => {
const check = (ok, msg) => { if (!ok) throw new Error(msg); };
await i18n.use(initReactI18next).init({ lng: "en", resources: { en: { translation: catalogs.en } } });
window.piDesktop = { platform: "darwin", on: () => () => {}, invoke: async () => ({ok:true}) };
useAppStore.setState({ activeSessionId: "ccd", sessions: [{id:"ccd",title:"Test title"}], workspace:null });
let copiedText;
Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { copiedText = text; } } });
const view = createRoot(document.getElementById("root"));
flushSync(() => view.render(<><ConversationTopbar sidebarCollapsed={false} onToggleSidebar={()=>{}} onNewTask={()=>{}} onOpenSearch={()=>{}} />
<div className="thread-content"><div className="prose-chat"><Markdown source={'Hello\n\n'+String.fromCharCode(96).repeat(3)+'js\nconst x = 1;\n'+String.fromCharCode(96).repeat(3)+'\n\n> Quote\n\n| Name | Value |\n| --- | --- |\n| A | B |'} /></div>
<TurnProcess turnId="ccd" processParts={[]} turnParts={[]} visibleSteps={1} isActive={false} failed={false}><p>Details</p></TurnProcess>
<div className="reply-footer"><MessageMeta modelId="Test model" responseDurationMs={1000} responseOutputTokens={248} /><div className="message-actions"><button>Copy</button></div></div><WorkingIndicator /><span className="diff-count-add">+2</span><span className="diff-count-del">−1</span></div></>));
const title = document.querySelector('.ct-title-trigger');
check(title.querySelector('svg'), 'Title chevron missing');
check(!document.querySelector('[role="tablist"]'), 'Unexpected tab strip');
flushSync(() => title.click());
check(document.querySelector('[role="menu"]'), 'Title menu did not open');
flushSync(() => document.querySelector('[role="menuitem"]').click());
check(document.querySelector('.ct-title-input'), 'Existing rename editor did not open');
const process = document.querySelector('.turn-process > button');
check(process.lastElementChild.textContent === '▸', 'Trailing triangle missing');
check(process.getAttribute('aria-expanded') === 'false', 'Process should start collapsed');
flushSync(() => process.click());
check(process.getAttribute('aria-expanded') === 'true', 'Process did not expand');
flushSync(() => process.click());
check(process.getAttribute('aria-expanded') === 'false', 'Process did not collapse');
check(getComputedStyle(document.querySelector('.code-block-lang')).display === 'none', 'Language band remains');
const actions = document.querySelector('.code-block-head');
check(getComputedStyle(actions).position === 'absolute' && getComputedStyle(actions).right === '4px', 'Copy is not pinned');
check(getComputedStyle(actions).top === '4px', 'Code top inset');
const table = document.querySelector('.markdown-table');
const tableActions = table.querySelector('.markdown-table-actions');
check(getComputedStyle(tableActions).position === 'absolute', 'Table actions take layout space');
check(getComputedStyle(tableActions).top === '4px' && getComputedStyle(tableActions).right === '4px', 'Table action inset');
check(getComputedStyle(tableActions).opacity === '0', 'Table actions visible at rest');
const tableButton = tableActions.querySelector('button');
tableButton.focus();
check(document.activeElement === tableButton && getComputedStyle(tableActions).opacity === '1', 'Table keyboard reveal');
check(tableButton.getBoundingClientRect().height === 24, 'Table action size');
const footer = document.querySelector('.reply-footer');
check(footer.getBoundingClientRect().height === 24, 'Reply footer height');
const meta = footer.querySelector('.message-meta');
check(getComputedStyle(meta).flexWrap === 'nowrap', 'Metadata wraps');
for (const chip of meta.children) check(getComputedStyle(chip).backgroundColor === 'rgba(0, 0, 0, 0)', 'Metadata has pill fill');
const quote = document.querySelector('blockquote');
check(quote.getBoundingClientRect().height === 20, 'Single-line quote must occupy one text line');
check(getComputedStyle(quote).paddingTop === '0px', 'Quote vertical padding');
const copy = actions.querySelector('button');
copy.focus();
check(getComputedStyle(copy).opacity === '1', 'Copy is not visible to keyboard');
flushSync(() => copy.click());
await Promise.resolve();
check(copiedText === 'const x = 1;', 'Copy changed fenced source');
check(document.querySelector('.code-block').getBoundingClientRect().height <= 36, 'Single line code is not compact');
const mark = document.querySelector('.turn-working-mark');
check(mark && mark.querySelector('svg > path'), 'Running asterisk missing');
check(mark.getBoundingClientRect().width === 24 && mark.getBoundingClientRect().height === 24, 'Running seat geometry');
for (const theme of ['light','dark']) {
 document.documentElement.dataset.theme=theme;
 for (const [cls, token] of [['diff-count-add','--ds-diff-added'],['diff-count-del','--ds-diff-removed']]) {
  const probe = document.createElement('span'); probe.style.color='var('+token+')'; document.body.append(probe);
  check(getComputedStyle(document.querySelector('.'+cls)).color === getComputedStyle(probe).color, 'Diff token '+theme); probe.remove();
 }
}
document.body.dataset.result='passed';
view.unmount();
})().catch(error => { document.body.dataset.result='failed'; document.body.textContent=error.stack; });
`;

test("CCD header menu, process disclosure, code controls and running seat retain their user paths", async () => {
  let chrome = process.env.CHROME;
  if (!chrome) {
    const config = await readFile(join(process.env.HOME, ".zshrc"), "utf8");
    chrome = config.match(/^export CHROME="([^"]+)"/m)?.[1]?.replace("$HOME", process.env.HOME);
  }
  assert.ok(chrome, "Set CHROME to the host Chrome executable");
  const temp = await mkdtemp(join(tmpdir(), "pi-ccd-transcript-"));
  try {
    await build({ stdin: { contents: fixture, resolveDir: root, loader: "tsx" },
      outfile: join(temp, "renderer.js"), bundle: true, platform: "browser", format: "iife", jsx: "automatic",
      define: { "process.env.NODE_ENV": '"production"', "import.meta.env": '{"DEV":false}' },
      loader: { ".css": "empty" },
      alias: { "@pi-desktop/i18n": join(root,"packages/i18n/src"), "@pi-desktop/shared": join(root,"packages/shared/src"),
        react: join(root,"apps/desktop/node_modules/react"), "react-dom": join(root,"apps/desktop/node_modules/react-dom") },
      nodePaths: [join(root,"apps/desktop/node_modules")], logLevel: "silent" });
    const css = (await loadStyles()).replace(/@import[^;]+;/g, "").replace(/@theme\s*\{/g, ":root {");
    await writeFile(join(temp,"index.html"), '<!doctype html><html data-theme="light"><head><meta charset="utf-8"><style>'+css+'</style></head><body><div id="root"></div><script src="renderer.js"></script></body></html>');
    const { stdout } = await promisify(execFile)(chrome, ['--headless','--no-sandbox','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=5000','--user-data-dir='+join(temp,'profile'),'file://'+join(temp,'index.html')], { timeout: 30000, maxBuffer: 4*1024*1024 });
    assert.match(stdout, /data-result="passed"/, stdout.slice(-3000));
  } finally { await rm(temp, { recursive: true, force: true }); }
});
