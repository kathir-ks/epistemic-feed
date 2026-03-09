export interface CompletionParams {
  system?: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  maxTokens?: number;
  temperature?: number;
}

export interface CompletionResult {
  content: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface StreamChunk {
  content: string;
  done: boolean;
}

export interface AIProvider {
  readonly name: string;
  complete(params: CompletionParams): Promise<CompletionResult>;
  stream(params: CompletionParams): AsyncIterable<StreamChunk>;
  embed?(text: string): Promise<number[]>;
}

export type AITask =
  | "score"
  | "summarize"
  | "extractConcepts"
  | "suggestConnections"
  | "generateQueries"
  | "classifyDepth"
  | "explain"
  | "chat";

export type ProviderName = "claude" | "openai" | "ollama" | "openrouter";

export interface AIConfig {
  providers: {
    claude?: { apiKey: string; model?: string };
    openai?: { apiKey: string; model?: string };
    ollama?: { baseUrl: string; model?: string };
    openrouter?: { apiKey: string; model?: string };
  };
  taskAssignment: Record<AITask, ProviderName>;
}
