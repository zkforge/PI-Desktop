import { estimateTextTokens, estimateMessageTokens } from "@earendil-works/pi-ai/utils/estimate";
import { resolve } from "node:path";
import { contentText, getCurrentSystemPrompt, getCurrentTools, type TranscriptContext } from "@earendil-works/pi-ai";
import type { ContextSource, ContextSourcesSnapshot } from "@pi-desktop/shared";
import type { ProjectInstructions } from "./project-instructions.js";
import { pluginSkillsPromptSections } from "./plugin-skills-prompt.js";
import type { PluginSkillDef } from "./plugin-skills.js";

/** Inspect the retained request, not full history or the filesystem today. */
export function captureContextSources(
  context: TranscriptContext,
  instructions: ProjectInstructions | undefined,
  skills: readonly PluginSkillDef[],
  workspaceRoot?: string,
): ContextSourcesSnapshot {
  const sources: ContextSource[] = [];
  const prompt = getCurrentSystemPrompt(context.messages);
  if (prompt) sources.push({ id: "prompt", kind: "prompt", name: "system", state: "included", content: prompt });
  for (const entry of instructions?.entries ?? []) {
    // Extensions can replace the prompt. Do not claim removed instructions survived.
    if (!entry.content || !prompt.includes(`## ${entry.source}\n\n${entry.content}`)) continue;
    sources.push({ id: `instruction:${entry.source}`, kind: entry.path ? "instruction" : "prompt", name: entry.source.split(/[\\/]/).at(-1) || entry.source,
      path: entry.path, state: "included", content: entry.content });
  }
  const catalog = pluginSkillsPromptSections(skills);
  for (const skill of skills) {
    const content = catalog[`skill:${skill.id}`];
    if (!content || !prompt.includes(content)) continue;
    sources.push({ id: `catalog:${skill.id}`, kind: "skill", name: skill.name, path: skill.path, state: "catalog", content });
  }
  const calls = new Map<string, { name: string; arguments: Record<string, unknown> }>();
  for (const message of context.messages) {
    if (message.role === "assistant") {
      for (const block of message.content) {
        if (block.type === "toolCall") calls.set(block.id, block);
      }
    }
    if (message.role !== "toolResult" || message.isError) continue;
    const call = calls.get(message.toolCallId);
    if (!call) continue;
    const content = contentText(message.content);
    if (call.name === "Skill") {
      // The host owns this envelope; only its Location header is source metadata.
      const path = /^# Skill: [^\n]+\nLocation: ([^\n]+)\n/.exec(content)?.[1];
      sources.push({ id: `skill:${message.toolCallId}`, kind: "skill", name: String(call.arguments.id ?? "Skill"),
        path, state: "included", content });
    } else if (call.name === "Read" || call.name === "read") {
      const path = call.arguments.file_path ?? call.arguments.path;
      if (typeof path !== "string") continue;
      sources.push({ id: `file:${message.toolCallId}`, kind: "file", name: path.split(/[\\/]/).at(-1) || path,
        path: workspaceRoot ? resolve(workspaceRoot, path) : path, state: "included", content });
    }
  }
  for (const tool of getCurrentTools(context.messages)) {
    sources.push({ id: `tool:${tool.name}`, kind: "tool", name: tool.name, state: "included", content: JSON.stringify(tool, null, 2) });
  }
  let remainingPrompt = prompt;
  const estimatedTokens = { instruction: 0, skill: 0, file: 0, prompt: 0, tool: 0, message: 0 };
  let readTokens = 0;
  for (const source of sources) {
    source.estimatedTokens = estimateTextTokens(source.content);
    // The composed prompt preview overlaps its individual sources. Only its
    // remainder contributes to the summary, so no instructions are counted twice.
    if (source.kind === "prompt") continue;
    estimatedTokens[source.kind] += source.estimatedTokens;
    if (source.kind === "instruction" || source.state === "catalog") {
      remainingPrompt = remainingPrompt.replace(source.content, "");
    } else if (source.kind === "file" || source.kind === "skill") {
      readTokens += source.estimatedTokens;
    }
  }
  estimatedTokens.prompt = estimateTextTokens(remainingPrompt);
  estimatedTokens.message = Math.max(0, context.messages.reduce((total, message) =>
    total + (message.role === "system" ? 0 : estimateMessageTokens(message)), 0) - readTokens);
  return { capturedAt: new Date().toISOString(), sources, estimatedTokens };
}
