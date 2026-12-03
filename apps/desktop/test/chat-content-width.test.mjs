import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadStyles } from "./helpers/styles.mjs";

const source = await readFile(new URL("../src/components/ChatSurface.tsx", import.meta.url), "utf8");
const styles = await loadStyles();

test("conversation retains its saved width without interactive resize handles", () => {
  assert.match(source, /resolveChatContentMaxWidth\(state.settings\?\.chatContentMaxWidth\)/);
  for (const property of ["--chat-content-max-width", "--chat-composer-max-width", "--chat-prose-max-width"]) {
    assert.ok(source.includes(property));
  }
  assert.doesNotMatch(source, /ConversationWidthHandles/);
  assert.doesNotMatch(styles, /\.chat-width-handle|data-chat-resizing/);
});
