import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";

const stylesSource = await loadStyles();
const markdownSource = await readFile(
  new URL("../src/components/Markdown.tsx", import.meta.url),
  "utf8",
);
const filesTabSource = await readFile(
  new URL("../src/components/workpanel/FilesTab.tsx", import.meta.url),
  "utf8",
);
const shikiSource = await readFile(
  new URL("../src/lib/shiki.ts", import.meta.url),
  "utf8",
);

test("chat prose keeps a refined hierarchy and quieter chrome", () => {
  assert.match(stylesSource, /\.prose-chat\s*\{/);
  assert.match(stylesSource, /\.prose-chat h1\s*\{[\s\S]*?font-size:\s*var\(--text-xl\)/);
  assert.match(stylesSource, /\.prose-chat h2\s*\{[\s\S]*?font-size:\s*var\(--text-lg-plus\)/);
  // A blockquote is a soft tile without a rail.
  assert.match(stylesSource, /\.prose-chat blockquote\s*\{[^}]*background:\s*var\(--ds-tile\)/);
  assert.doesNotMatch(stylesSource, /\.prose-chat blockquote\s*\{[^}]*border-left/);
  assert.match(stylesSource, /\.prose-chat hr\s*\{[^}]*height:\s*0/);
  assert.match(stylesSource, /\.prose-chat code\s*\{/);
  // A hairline frames the table. Row separation is tonal.
  assert.match(stylesSource, /\.prose-chat \.table-wrap\s*\{/);
  assert.match(stylesSource, /\.prose-chat \.table-wrap\s*\{[^}]*border:\s*1px solid var\(--ds-border-default\)/);
  assert.doesNotMatch(stylesSource, /\.prose-chat th,\s*\.prose-chat td\s*\{[^}]*border-bottom/);
  assert.match(stylesSource, /\.prose-chat th\s*\{[^}]*background:\s*var\(--ds-tile-deep\)/);
  assert.match(stylesSource, /\.prose-chat tbody tr:nth-child\(even\) td\s*\{[^}]*background:\s*var\(--ds-tile\)/);
  assert.match(stylesSource, /\.prose-chat tbody tr:hover td\s*\{[^}]*background:\s*var\(--ds-tile-hover\)/);
  // Wide GFM tables stay in the transcript: full-width wrap, wrapping cells,
  // no nowrap headers (PR #195).
  assert.match(stylesSource, /\.prose-chat \.table-wrap\s*\{[^}]*width:\s*100%/);
  assert.match(stylesSource, /\.prose-chat \.table-wrap table\s*\{[^}]*width:\s*100%/);
  assert.match(
    stylesSource,
    /\.prose-chat th,\s*\.prose-chat td\s*\{[^}]*overflow-wrap:\s*anywhere/,
  );
  assert.doesNotMatch(stylesSource, /\.prose-chat th\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(stylesSource, /\.code-block\s*\{[^}]*border-radius:\s*var\(--radius-md-plus\)/);
  assert.match(stylesSource, /\.code-block\s*\{[^}]*border:\s*1px solid var\(--ds-border-default\)/);
  assert.doesNotMatch(stylesSource, /\.code-block-head\s*\{[^}]*border-bottom/);
  assert.match(stylesSource, /\.code-block-lang\s*\{[\s\S]*?font-family:\s*var\(--font-mono\)/);
  assert.match(stylesSource, /\.thinking-prose\s*\{[\s\S]*?font-size:\s*var\(--text-sm-plus\)/);
});

test("markdown renderer still streams by memoized blocks", () => {
  assert.match(markdownSource, /function useBlocks\(source: string, maxTailCodeUnits: number\)/);
  assert.match(markdownSource, /advanceMarkdownBlocks\(/);
  assert.match(markdownSource, /MAX_STREAMING_MARKDOWN_TAIL_CODE_UNITS/);
  assert.match(markdownSource, /const markdownComponents: Components =/);
  assert.match(markdownSource, /className="code-block"/);
  assert.match(markdownSource, /className="table-wrap"/);
});

test("markdown resolves relative file links against a base directory", () => {
  assert.match(markdownSource, /baseDir\?: string/);
  assert.match(markdownSource, /remarkChatFileLinks/);
  assert.match(
    markdownSource,
    /toWorkspaceRel\(decoded, root, baseDir\)/,
  );
  assert.match(markdownSource, /markdownLinkFileTarget\(href, root, baseDir\)/);
  assert.match(filesTabSource, /baseDir=\{fileDirOf\(selected\)\}/);
});

test("code blocks keep Shiki syntax ink on a single paper surface", () => {
  assert.match(
    shikiSource,
    /export const THEMES = \{\s*light:\s*"one-light",\s*dark:\s*"one-dark-pro"\s*\}/,
  );
  assert.doesNotMatch(shikiSource, /github-light|github-dark/);

  // Both themes paint the code surface at the outer card.
  assert.match(stylesSource, /\.code-block\s*\{[^}]*background:\s*var\(--ds-bg-elevated\)/);
  assert.doesNotMatch(stylesSource, /:root\[data-theme="light"\] \.code-block\s*\{[^}]*background:/);

  // No nested wash on pre/code/token spans.
  assert.match(
    stylesSource,
    /\.prose-chat \.code-block pre\s*\{[\s\S]*?background:\s*transparent !important/,
  );
  assert.match(
    stylesSource,
    /\.prose-chat \.code-block pre code\s*\{[\s\S]*?background:\s*transparent !important/,
  );
  assert.match(
    stylesSource,
    /\.code-block pre,\s*\.code-block code,[\s\S]*?background-color:\s*transparent/,
  );

  // Header is transparent (no second plate).
  assert.match(
    stylesSource,
    /\.code-block-head\s*\{[\s\S]*?background:\s*transparent/,
  );
});

test("light theme markdown uses paper-quiet surfaces", () => {
  assert.match(
    stylesSource,
    /\.prose-chat a\s*\{[^}]*color:\s*var\(--ds-accent\)[^}]*text-decoration-line:\s*underline/,
  );
  assert.match(
    stylesSource,
    /\.prose-chat code\s*\{[^}]*background:\s*var\(--ds-bg-inset\)[^}]*border:\s*1px solid var\(--ds-border-default\)/,
  );
  // Blockquotes keep their muted ink in light; the tile fill comes from the
  // theme-agnostic base rule, so the override sets colour only (D297).
  const lightBlockquote = stylesSource.match(
    /:root\[data-theme="light"\] \.prose-chat blockquote\s*\{[^}]*\}/,
  );
  assert.ok(lightBlockquote, "light theme should still tune the blockquote ink");
  assert.match(lightBlockquote[0], /color:\s*color-mix\(in oklab,\s*var\(--ds-text-primary\) 72%/);
  assert.doesNotMatch(lightBlockquote[0], /border|background:/);
  // No light-only table shell: the tiles are tokens and need no override.
  assert.doesNotMatch(
    stylesSource,
    /:root\[data-theme="light"\] \.prose-chat \.table-wrap\s*\{/,
  );
});
