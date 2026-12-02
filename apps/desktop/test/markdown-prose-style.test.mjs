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
  assert.match(stylesSource, /\.thread-content \.prose-chat h1\s*\{[^}]*font-size:\s*var\(--transcript-heading-size\)/);
  assert.match(stylesSource, /\.thread-content \.prose-chat h2\s*\{[^}]*font-size:\s*var\(--text-lg\)/);
  // Transcript quotes use a rail; panel Markdown keeps its existing tile.
  assert.match(stylesSource, /\.prose-chat blockquote\s*\{[^}]*background:\s*var\(--ds-tile\)/);
  assert.match(stylesSource, /\.thread-content \.prose-chat blockquote\s*\{[^}]*border-left: 4px solid var\(--ds-border-default\)/);
  assert.match(stylesSource, /\.prose-chat hr\s*\{[^}]*height:\s*0/);
  assert.match(stylesSource, /\.prose-chat code\s*\{/);
  // The table shell and header have separate outline roles.
  assert.match(stylesSource, /\.prose-chat \.table-wrap\s*\{/);
  assert.match(stylesSource, /\.prose-chat \.table-wrap\s*\{[^}]*border:\s*1px solid var\(--ds-border-default\)/);
  assert.match(stylesSource, /\.prose-chat th\s*\{[^}]*border-bottom:\s*1px solid var\(--ds-table-head-line\)/);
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
  assert.match(stylesSource, /\.code-block\s*\{[^}]*border-radius:\s*var\(--radius-xs\)/);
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

test("code blocks use one-dark-pro with a single surface background", () => {
  assert.match(
    shikiSource,
    /export const THEMES = \{\s*light:\s*"one-light",\s*dark:\s*"one-dark-pro"\s*\}/,
  );
  assert.doesNotMatch(shikiSource, /github-light|github-dark/);

  // Outer card owns the one-dark / one-light editor bg once.
  assert.match(stylesSource, /\.code-block\s*\{[\s\S]*?--code-block-bg:\s*#282c34/);
  assert.match(
    stylesSource,
    /:root\[data-theme="light"\] \.code-block\s*\{[\s\S]*?--code-block-bg:\s*#fafafa/,
  );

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

test("markdown links and inline code use semantic ink and surface tokens", () => {
  assert.match(stylesSource, /\.prose-chat a\s*\{[^}]*color:\s*var\(--ds-link\);[^}]*text-decoration-color:\s*var\(--ds-link-underline\)/);
  assert.match(stylesSource, /\.prose-chat code\s*\{[^}]*background:\s*var\(--ds-inline-code-fill\);[^}]*border:\s*1px solid var\(--ds-inline-code-border\);[^}]*color:\s*var\(--ds-inline-code-text\)/);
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
