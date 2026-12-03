import { MODEL_ICONS } from "./model-icon-data";

type Target = { id: string; name: string };

/** Resolve the model family before considering the account that serves it. */
export function resolveModelIcon(provider: Target, model: Target) {
  const families: Array<[RegExp, string]> = [
    [/deepseek/i, "deepseek"], [/step(?:fun)?[- .]?\d|stepfun/i, "stepfun"],
    [/glm|zhipu/i, "zhipu"], [/kimi|moonshot/i, "kimi"],
    [/minimax/i, "minimax"], [/claude|sonnet|opus|haiku|anthropic/i, "claude"],
    [/gpt|openai|codex|(?:^|[ /])o[134](?:[- ]|$)/i, "openai"],
    [/gemini|google/i, "gemini"], [/qwen|qwq/i, "qwen"],
    [/grok|xai/i, "grok"], [/hunyuan|hy[34]|混元/i, "hunyuan"],
    [/mistral|mixtral|codestral/i, "mistral"], [/llama|meta/i, "meta"],
  ];
  for (const text of [model.id.split("/").pop() + " " + model.name, provider.name]) {
    const match = families.find(([pattern]) => pattern.test(text));
    if (match) return { slug: match[1], mark: MODEL_ICONS[match[1]] };
  }
  return null;
}

export function modelIconInitial(_provider: Target, model: Target) {
  return Array.from(model.name.trim())[0]?.toUpperCase() ?? "?";
}
