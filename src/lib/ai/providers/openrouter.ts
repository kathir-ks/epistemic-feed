import OpenAI from "openai";
import type { AIProvider, CompletionParams, CompletionResult, StreamChunk } from "../types";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

// Popular free models on OpenRouter (no API key cost)
export const FREE_MODELS = [
  "deepseek/deepseek-chat-v3-0324:free",
  "google/gemma-3-27b-it:free",
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-4-maverick:free",
  "meta-llama/llama-4-scout:free",
  "microsoft/phi-4-reasoning-plus:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "nvidia/llama-3.1-nemotron-ultra-253b-v1:free",
  "qwen/qwen3-235b-a22b:free",
] as const;

export class OpenRouterProvider implements AIProvider {
  readonly name = "openrouter";
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model?: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: OPENROUTER_BASE_URL,
      defaultHeaders: {
        "HTTP-Referer": "https://github.com/kathir-ks/epistemic-feed",
        "X-Title": "Epistemic Feed",
      },
    });
    this.model = model ?? FREE_MODELS[0];
  }

  async complete(params: CompletionParams): Promise<CompletionResult> {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (params.system) {
      messages.push({ role: "system", content: params.system });
    }
    for (const m of params.messages) {
      messages.push({ role: m.role, content: m.content });
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      max_tokens: params.maxTokens ?? 4096,
      temperature: params.temperature,
      messages,
    });

    return {
      content: response.choices[0]?.message?.content ?? "",
      usage: response.usage
        ? {
            inputTokens: response.usage.prompt_tokens,
            outputTokens: response.usage.completion_tokens ?? 0,
          }
        : undefined,
    };
  }

  async *stream(params: CompletionParams): AsyncIterable<StreamChunk> {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (params.system) {
      messages.push({ role: "system", content: params.system });
    }
    for (const m of params.messages) {
      messages.push({ role: m.role, content: m.content });
    }

    const stream = await this.client.chat.completions.create({
      model: this.model,
      max_tokens: params.maxTokens ?? 4096,
      temperature: params.temperature,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content ?? "";
      if (content) {
        yield { content, done: false };
      }
    }
    yield { content: "", done: true };
  }
}
