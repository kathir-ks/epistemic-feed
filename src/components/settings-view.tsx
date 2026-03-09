"use client";

import { useState, useEffect } from "react";

interface Settings {
  aiProviders: {
    claude: { apiKey: string; model: string; enabled: boolean };
    openai: { apiKey: string; model: string; enabled: boolean };
    openrouter: { apiKey: string; model: string; enabled: boolean };
    ollama: { baseUrl: string; model: string; enabled: boolean };
  };
  feedRatios: {
    interest: number;
    adjacent: number;
    serendipitous: number;
  };
  discovery: {
    searxngUrl: string;
    snowballMaxDepth: number;
    snowballMaxPages: number;
    crawlRateLimit: number;
  };
}

const defaultSettings: Settings = {
  aiProviders: {
    claude: { apiKey: "", model: "claude-sonnet-4-20250514", enabled: false },
    openai: { apiKey: "", model: "gpt-4o-mini", enabled: false },
    openrouter: {
      apiKey: "",
      model: "deepseek/deepseek-chat-v3-0324:free",
      enabled: false,
    },
    ollama: {
      baseUrl: "http://localhost:11434",
      model: "llama3",
      enabled: true,
    },
  },
  feedRatios: {
    interest: 70,
    adjacent: 15,
    serendipitous: 15,
  },
  discovery: {
    searxngUrl: "http://localhost:8080",
    snowballMaxDepth: 2,
    snowballMaxPages: 10,
    crawlRateLimit: 1,
  },
};

export function SettingsView() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setSettings({ ...defaultSettings, ...data });
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return <p className="text-sm text-muted">Loading settings...</p>;

  return (
    <div className="space-y-8">
      {/* AI Providers */}
      <section>
        <h2 className="text-lg font-semibold mb-4">AI Providers</h2>
        <div className="space-y-4">
          {/* Claude */}
          <div className="p-4 border border-border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm">Claude (Anthropic)</span>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.aiProviders.claude.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      aiProviders: {
                        ...settings.aiProviders,
                        claude: {
                          ...settings.aiProviders.claude,
                          enabled: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="password"
                value={settings.aiProviders.claude.apiKey}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      claude: {
                        ...settings.aiProviders.claude,
                        apiKey: e.target.value,
                      },
                    },
                  })
                }
                placeholder="API Key"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                value={settings.aiProviders.claude.model}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      claude: {
                        ...settings.aiProviders.claude,
                        model: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Model"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* OpenAI */}
          <div className="p-4 border border-border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm">OpenAI</span>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.aiProviders.openai.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      aiProviders: {
                        ...settings.aiProviders,
                        openai: {
                          ...settings.aiProviders.openai,
                          enabled: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="password"
                value={settings.aiProviders.openai.apiKey}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      openai: {
                        ...settings.aiProviders.openai,
                        apiKey: e.target.value,
                      },
                    },
                  })
                }
                placeholder="API Key"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                value={settings.aiProviders.openai.model}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      openai: {
                        ...settings.aiProviders.openai,
                        model: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Model"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* OpenRouter */}
          <div className="p-4 border border-border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="font-semibold text-sm">OpenRouter</span>
                <span className="ml-2 text-xs text-interest">(free models available)</span>
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.aiProviders.openrouter.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      aiProviders: {
                        ...settings.aiProviders,
                        openrouter: {
                          ...settings.aiProviders.openrouter,
                          enabled: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="password"
                value={settings.aiProviders.openrouter.apiKey}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      openrouter: {
                        ...settings.aiProviders.openrouter,
                        apiKey: e.target.value,
                      },
                    },
                  })
                }
                placeholder="API Key"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
              <select
                value={settings.aiProviders.openrouter.model}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      openrouter: {
                        ...settings.aiProviders.openrouter,
                        model: e.target.value,
                      },
                    },
                  })
                }
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              >
                <option value="deepseek/deepseek-chat-v3-0324:free">DeepSeek V3 (free)</option>
                <option value="google/gemma-3-27b-it:free">Gemma 3 27B (free)</option>
                <option value="google/gemini-2.0-flash-exp:free">Gemini 2.0 Flash (free)</option>
                <option value="meta-llama/llama-4-maverick:free">Llama 4 Maverick (free)</option>
                <option value="meta-llama/llama-4-scout:free">Llama 4 Scout (free)</option>
                <option value="microsoft/phi-4-reasoning-plus:free">Phi-4 Reasoning+ (free)</option>
                <option value="mistralai/mistral-small-3.1-24b-instruct:free">Mistral Small 3.1 (free)</option>
                <option value="nvidia/llama-3.1-nemotron-ultra-253b-v1:free">Nemotron Ultra 253B (free)</option>
                <option value="qwen/qwen3-235b-a22b:free">Qwen3 235B (free)</option>
              </select>
            </div>
            <p className="text-xs text-muted mt-2">
              Free tier requires an API key from openrouter.ai (no credit card needed).
              Select a free model above or type any OpenRouter model ID.
            </p>
          </div>

          {/* Ollama */}
          <div className="p-4 border border-border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm">Ollama (Local)</span>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.aiProviders.ollama.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      aiProviders: {
                        ...settings.aiProviders,
                        ollama: {
                          ...settings.aiProviders.ollama,
                          enabled: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={settings.aiProviders.ollama.baseUrl}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      ollama: {
                        ...settings.aiProviders.ollama,
                        baseUrl: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Base URL"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                value={settings.aiProviders.ollama.model}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProviders: {
                      ...settings.aiProviders,
                      ollama: {
                        ...settings.aiProviders.ollama,
                        model: e.target.value,
                      },
                    },
                  })
                }
                placeholder="Model"
                className="bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feed Ratios */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Feed Ratios</h2>
        <div className="p-4 border border-border rounded-lg space-y-3">
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted w-32">Interest</label>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.feedRatios.interest}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  feedRatios: {
                    ...settings.feedRatios,
                    interest: Number(e.target.value),
                  },
                })
              }
              className="flex-1"
            />
            <span className="text-sm w-12 text-right">
              {settings.feedRatios.interest}%
            </span>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted w-32">Adjacent</label>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.feedRatios.adjacent}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  feedRatios: {
                    ...settings.feedRatios,
                    adjacent: Number(e.target.value),
                  },
                })
              }
              className="flex-1"
            />
            <span className="text-sm w-12 text-right">
              {settings.feedRatios.adjacent}%
            </span>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted w-32">Serendipitous</label>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.feedRatios.serendipitous}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  feedRatios: {
                    ...settings.feedRatios,
                    serendipitous: Number(e.target.value),
                  },
                })
              }
              className="flex-1"
            />
            <span className="text-sm w-12 text-right">
              {settings.feedRatios.serendipitous}%
            </span>
          </div>
        </div>
      </section>

      {/* Discovery */}
      <section>
        <h2 className="text-lg font-semibold mb-4">Discovery</h2>
        <div className="p-4 border border-border rounded-lg space-y-3">
          <div>
            <label className="text-xs text-muted block mb-1">SearXNG URL</label>
            <input
              type="text"
              value={settings.discovery.searxngUrl}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  discovery: {
                    ...settings.discovery,
                    searxngUrl: e.target.value,
                  },
                })
              }
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-muted block mb-1">
                Snowball max depth
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={settings.discovery.snowballMaxDepth}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    discovery: {
                      ...settings.discovery,
                      snowballMaxDepth: Number(e.target.value),
                    },
                  })
                }
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">
                Snowball max pages
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={settings.discovery.snowballMaxPages}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    discovery: {
                      ...settings.discovery,
                      snowballMaxPages: Number(e.target.value),
                    },
                  })
                }
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">
                Rate limit (req/sec)
              </label>
              <input
                type="number"
                min={0.1}
                max={10}
                step={0.1}
                value={settings.discovery.crawlRateLimit}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    discovery: {
                      ...settings.discovery,
                      crawlRateLimit: Number(e.target.value),
                    },
                  })
                }
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="px-6 py-2 bg-accent text-white rounded text-sm hover:bg-accent-hover disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </div>
  );
}
