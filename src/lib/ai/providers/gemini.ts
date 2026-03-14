import { GoogleGenAI } from "@google/genai";
import type {
  AIProvider,
  CompletionParams,
  CompletionResult,
  StreamChunk,
} from "../types";
import {
  canMakeRequest,
  recordRequest,
  waitForAvailability,
} from "../rate-limiter";

const DEFAULT_MODEL = "gemini-2.0-flash";

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  private client: GoogleGenAI;
  private model: string;

  constructor(apiKey: string, model?: string) {
    this.client = new GoogleGenAI({ apiKey });
    this.model = model ?? DEFAULT_MODEL;
  }

  private isGemmaModel(): boolean {
    return this.model.startsWith("gemma-");
  }

  private formatContents(params: CompletionParams) {
    const contents = params.messages.map((m) => ({
      role: m.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: m.content }],
    }));

    // Gemma models don't support systemInstruction — prepend as a user message
    if (this.isGemmaModel() && params.system) {
      contents.unshift({
        role: "user" as const,
        parts: [{ text: `[System Instructions]\n${params.system}` }],
      });
      // Add a model ack so the conversation alternates correctly
      contents.splice(1, 0, {
        role: "model" as const,
        parts: [{ text: "Understood. I will follow these instructions." }],
      });
    }

    return contents;
  }

  async complete(params: CompletionParams): Promise<CompletionResult> {
    // Wait for rate limit availability (blocks up to ~65s)
    const available = await waitForAvailability(this.model);
    if (!available) {
      throw new Error(
        `Gemini rate limit exceeded for ${this.model}. Try again later.`
      );
    }

    recordRequest(this.model);

    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: this.formatContents(params),
        config: {
          ...(this.isGemmaModel() ? {} : { systemInstruction: params.system }),
          maxOutputTokens: params.maxTokens ?? 2048,
          temperature: params.temperature ?? 0.7,
        },
      });

      const text = response.text ?? "";
      const usage = response.usageMetadata;

      return {
        content: text,
        usage: usage
          ? {
              inputTokens: usage.promptTokenCount ?? 0,
              outputTokens: usage.candidatesTokenCount ?? 0,
            }
          : undefined,
      };
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        error.message?.includes("429")
      ) {
        throw new Error(`Gemini rate limited on ${this.model}: ${error.message}`);
      }
      throw error;
    }
  }

  async *stream(params: CompletionParams): AsyncIterable<StreamChunk> {
    const available = await waitForAvailability(this.model);
    if (!available) {
      throw new Error(
        `Gemini rate limit exceeded for ${this.model}. Try again later.`
      );
    }

    recordRequest(this.model);

    try {
      const response = await this.client.models.generateContentStream({
        model: this.model,
        contents: this.formatContents(params),
        config: {
          ...(this.isGemmaModel() ? {} : { systemInstruction: params.system }),
          maxOutputTokens: params.maxTokens ?? 2048,
          temperature: params.temperature ?? 0.7,
        },
      });

      for await (const chunk of response) {
        const text = chunk.text ?? "";
        if (text) {
          yield { content: text, done: false };
        }
      }

      yield { content: "", done: true };
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        error.message?.includes("429")
      ) {
        throw new Error(`Gemini rate limited on ${this.model}: ${error.message}`);
      }
      throw error;
    }
  }
}
