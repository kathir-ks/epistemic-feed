export interface SearxngResult {
  url: string;
  title: string;
  content: string;
  engine: string;
  score: number;
}

export interface SearxngSearchOptions {
  query: string;
  categories?: string[];
  engines?: string[];
  language?: string;
  pageNo?: number;
}

export class SearxngClient {
  private baseUrl: string;

  constructor(baseUrl = "http://localhost:8080") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async search(options: SearxngSearchOptions): Promise<SearxngResult[]> {
    const params = new URLSearchParams({
      q: options.query,
      format: "json",
    });

    if (options.categories?.length) {
      params.set("categories", options.categories.join(","));
    }
    if (options.engines?.length) {
      params.set("engines", options.engines.join(","));
    }
    if (options.language) {
      params.set("language", options.language);
    }
    if (options.pageNo) {
      params.set("pageno", String(options.pageNo));
    }

    const response = await fetch(`${this.baseUrl}/search?${params}`, {
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`SearXNG search failed: ${response.status}`);
    }

    const data = await response.json();

    return (data.results ?? []).map((r: Record<string, unknown>) => ({
      url: r.url as string,
      title: r.title as string,
      content: r.content as string,
      engine: r.engine as string,
      score: (r.score as number) ?? 0,
    }));
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/healthz`, {
        signal: AbortSignal.timeout(3000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
