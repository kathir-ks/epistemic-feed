import type { AIProvider, AITask, AIConfig, ProviderName } from "./types";
import { ClaudeProvider } from "./providers/claude";
import { OpenAIProvider } from "./providers/openai";
import { OllamaProvider } from "./providers/ollama";
import { GeminiProvider } from "./providers/gemini";
import { canMakeRequest } from "./rate-limiter";

const providers = new Map<string, AIProvider>();

function getOrCreateProvider(
  name: ProviderName,
  config: AIConfig
): AIProvider {
  const existing = providers.get(name);
  if (existing) return existing;

  let provider: AIProvider;

  switch (name) {
    case "claude": {
      const cfg = config.providers.claude;
      if (!cfg?.apiKey) throw new Error("Claude API key not configured");
      provider = new ClaudeProvider(cfg.apiKey, cfg.model);
      break;
    }
    case "openai": {
      const cfg = config.providers.openai;
      if (!cfg?.apiKey) throw new Error("OpenAI API key not configured");
      provider = new OpenAIProvider(cfg.apiKey, cfg.model);
      break;
    }
    case "ollama": {
      const cfg = config.providers.ollama;
      provider = new OllamaProvider(cfg?.baseUrl, cfg?.model);
      break;
    }
    case "gemini": {
      const cfg = config.providers.gemini;
      if (!cfg?.apiKey) throw new Error("Gemini API key not configured");
      provider = new GeminiProvider(cfg.apiKey, cfg.model);
      break;
    }
  }

  providers.set(name, provider);
  return provider;
}

function isProviderConfigured(name: ProviderName, config: AIConfig): boolean {
  switch (name) {
    case "claude":
      return !!config.providers.claude?.apiKey;
    case "openai":
      return !!config.providers.openai?.apiKey;
    case "ollama":
      return true; // Always available locally
    case "gemini":
      return !!config.providers.gemini?.apiKey;
  }
}

function isProviderAvailable(name: ProviderName, config: AIConfig): boolean {
  if (!isProviderConfigured(name, config)) return false;

  // For Gemini, also check rate limits
  if (name === "gemini") {
    const model = config.providers.gemini?.model ?? "gemini-2.0-flash";
    return canMakeRequest(model);
  }

  return true;
}

export function getProviderForTask(
  task: AITask,
  config: AIConfig
): AIProvider {
  const primaryName = config.taskAssignment[task];

  // Try primary provider first
  if (isProviderAvailable(primaryName, config)) {
    return getOrCreateProvider(primaryName, config);
  }

  // Try fallback chain
  const fallbackChain = config.fallbackChain ?? [];
  for (const fallback of fallbackChain) {
    if (fallback !== primaryName && isProviderAvailable(fallback, config)) {
      return getOrCreateProvider(fallback, config);
    }
  }

  // Last resort: try any configured provider
  const allProviders: ProviderName[] = ["gemini", "claude", "openai", "ollama"];
  for (const name of allProviders) {
    if (name !== primaryName && isProviderConfigured(name, config)) {
      return getOrCreateProvider(name, config);
    }
  }

  // If nothing else works, try the primary anyway (it will throw a clear error)
  return getOrCreateProvider(primaryName, config);
}

export function getDefaultConfig(): AIConfig {
  const config: AIConfig = {
    providers: {},
    taskAssignment: {
      score: "ollama",
      summarize: "ollama",
      extractConcepts: "ollama",
      suggestConnections: "ollama",
      generateQueries: "ollama",
      classifyDepth: "ollama",
      explain: "ollama",
      chat: "ollama",
    },
    fallbackChain: ["gemini", "ollama"],
  };

  // Gemini free tier — good default for users without paid APIs
  if (process.env.GEMINI_API_KEY) {
    config.providers.gemini = {
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
    };
    // Assign lightweight tasks to flash, keep heavy tasks for pro if available
    config.taskAssignment.score = "gemini";
    config.taskAssignment.summarize = "gemini";
    config.taskAssignment.extractConcepts = "gemini";
    config.taskAssignment.suggestConnections = "gemini";
    config.taskAssignment.generateQueries = "gemini";
    config.taskAssignment.classifyDepth = "gemini";
    config.taskAssignment.explain = "gemini";
    config.taskAssignment.chat = "gemini";
  }

  if (process.env.ANTHROPIC_API_KEY) {
    config.providers.claude = { apiKey: process.env.ANTHROPIC_API_KEY };
    config.taskAssignment.explain = "claude";
    config.taskAssignment.chat = "claude";
    config.taskAssignment.summarize = "claude";
    config.taskAssignment.extractConcepts = "claude";
    config.taskAssignment.suggestConnections = "claude";
    config.taskAssignment.generateQueries = "claude";
  }

  if (process.env.OPENAI_API_KEY) {
    config.providers.openai = { apiKey: process.env.OPENAI_API_KEY };
    if (!config.providers.claude) {
      config.taskAssignment.explain = "openai";
      config.taskAssignment.chat = "openai";
      config.taskAssignment.summarize = "openai";
      config.taskAssignment.extractConcepts = "openai";
      config.taskAssignment.suggestConnections = "openai";
      config.taskAssignment.generateQueries = "openai";
    }
  }

  config.providers.ollama = {
    baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
  };

  return config;
}

export function clearProviderCache() {
  providers.clear();
}

export type { AIProvider, AITask, AIConfig, ProviderName } from "./types";
export { getRateLimitStatus } from "./rate-limiter";
