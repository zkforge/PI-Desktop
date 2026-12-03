import { estimateTextTokens } from "@earendil-works/pi-ai/utils/estimate";
import { describe, expect, it } from "vitest";
import { normalizeContext, type AssistantMessage, type Message } from "@earendil-works/pi-ai";
import { captureContextSources } from "./context-sources.js";
import { pluginSkillsPromptSections } from "./plugin-skills-prompt.js";
import { projectInstructionsPrompt } from "./project-instructions-prompt.js";

const assistant: AssistantMessage = {
  role: "assistant", content: [
    { type: "toolCall", id: "s", name: "Skill", arguments: { id: "docs" } },
    { type: "toolCall", id: "r", name: "Read", arguments: { path: "src/a.ts" } },
    { type: "toolCall", id: "e", name: "Read", arguments: { path: "missing.ts" } },
  ], api: "openai-completions", provider: "local", model: "local", stopReason: "toolUse", timestamp: 1,
  usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } },
};
const results: Message[] = [
  { role: "toolResult", toolCallId: "s", toolName: "Skill", timestamp: 2, isError: false,
    content: [{ type: "text", text: "# Skill: Documents (docs)\nLocation: /skills/docs/SKILL.md\nReferences are relative to /skills/docs.\n\nWrite documents." }] },
  { role: "toolResult", toolCallId: "r", toolName: "Read", timestamp: 3, isError: false,
    content: [{ type: "text", text: "1: const a = 1;\n[truncated]" }] },
  { role: "toolResult", toolCallId: "e", toolName: "Read", timestamp: 4, isError: true,
    content: [{ type: "text", text: "File not found" }] },
];

describe("context source evidence", () => {
  it("distinguishes catalogs from loaded bodies and preserves partial read evidence", () => {
    const skills = [{ id: "docs", name: "Documents", path: "/skills/docs/SKILL.md" }];
    const snapshot = captureContextSources(normalizeContext({ messages: [
      { role: "system", content: "", sections: pluginSkillsPromptSections(skills), timestamp: 0 },
      assistant, ...results,
    ] }), undefined, skills, "/workspace");
    expect(snapshot.sources.filter(s => s.kind === "skill").map(s => s.state)).toEqual(["catalog", "included"]);
    expect(snapshot.sources.find(s => s.id === "skill:s")?.path).toBe("/skills/docs/SKILL.md");
    expect(snapshot.sources.filter(s => s.kind === "file")).toMatchObject([
      { id: "file:r", kind: "file", name: "a.ts", path: "/workspace/src/a.ts", state: "included", content: "1: const a = 1;\n[truncated]" },
    ]);
    // After compaction only the retained request is inspected, never prior results.
    const compacted = captureContextSources(normalizeContext({ messages: [{ role: "user", content: "Summary", timestamp: 5 }] }), undefined, skills);
    expect(compacted.sources).toEqual([]);
  });

  it("counts instruction and catalog text once in the estimated breakdown", () => {
    const instructions = { entries: [{ source: "AGENTS.md", path: "/workspace/AGENTS.md", content: "Use pnpm." }] };
    const skills = [{ id: "docs", name: "Documents", description: "Write documents." }];
    const catalog = pluginSkillsPromptSections(skills);
    const prompt = `${projectInstructionsPrompt(instructions)}\n\n${catalog["skill:docs"]}`;
    const snapshot = captureContextSources(normalizeContext({ systemPrompt: prompt, messages: [] }), instructions, skills);
    expect(snapshot.estimatedTokens?.instruction).toBe(estimateTextTokens("Use pnpm."));
    expect(snapshot.estimatedTokens?.skill).toBe(estimateTextTokens(catalog["skill:docs"]));
    expect(snapshot.estimatedTokens?.prompt).toBe(estimateTextTokens(prompt.replace("Use pnpm.", "").replace(catalog["skill:docs"], "")));
    expect(snapshot.estimatedTokens?.message).toBe(0);
  });

  it("shows only instruction and tool state that survives prompt replacement", () => {
    const instructions = { entries: [{ source: "AGENTS.md", path: "/workspace/AGENTS.md", content: "Use pnpm." }] };
    const tool = { name: "Read", description: "Read files", parameters: { type: "object" } };
    const context = normalizeContext({ messages: [
      { role: "system", content: "", timestamp: 0, sections: { context: projectInstructionsPrompt(instructions)! }, toolsAdded: [tool] },
    ] });
    expect(captureContextSources(context, instructions, []).sources.find(s => s.kind === "instruction")?.path).toBe("/workspace/AGENTS.md");
    context.messages.push({ role: "system", content: "", timestamp: 1, sections: { context: "Replacement" }, toolsRemoved: [{ name: "Read" }] });
    expect(captureContextSources(context, instructions, []).sources).toMatchObject([
      { id: "prompt", kind: "prompt", name: "system", state: "included", content: "Replacement" },
    ]);
  });
});
