import type { AIProvider, AITask, AIConfig } from "./types";
import { ClaudeProvider } from "./providers/claude";
import { OpenAIProvider } from "./providers/openai";
import { OllamaProvider } from "./providers/ollama";

const providers = new Map<string, AIProvider>();

function getOrCreateProvider(
  name: "claude" | "openai" | "ollama",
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
  }

  providers.set(name, provider);
  return provider;
}

export function getProviderForTask(task: AITask, config: AIConfig): AIProvider {
  const providerName = config.taskAssignment[task];
  return getOrCreateProvider(providerName, config);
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
  };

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

export type { AIProvider, AITask, AIConfig } from "./types";
