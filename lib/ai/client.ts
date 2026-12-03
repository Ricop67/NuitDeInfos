import Anthropic from "@anthropic-ai/sdk";

const key = process.env.ANTHROPIC_API_KEY;
export const anthropic = key ? new Anthropic({ apiKey: key }) : null;

export const MODELS = {
  fast: "claude-haiku-4-5-20251001",
  reasoning: "claude-sonnet-4-6",
} as const;

export function hasAI(): boolean {
  return anthropic !== null;
}
