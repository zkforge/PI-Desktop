/** Local request evidence, never a reconstruction of provider-side context. */
export type ContextSource = {
  id: string;
  kind: "instruction" | "skill" | "file" | "prompt" | "tool";
  name: string;
  path?: string;
  state: "included" | "catalog";
  content: string;
  estimatedTokens?: number;
};

export type ContextSourcesSnapshot = {
  capturedAt: string;
  sources: ContextSource[];
  /** Disjoint local estimates, independent of provider-reported usage. */
  estimatedTokens?: Record<ContextSource["kind"] | "message", number>;
};

export type ContextSourcesResponse = { snapshot: ContextSourcesSnapshot | null };
