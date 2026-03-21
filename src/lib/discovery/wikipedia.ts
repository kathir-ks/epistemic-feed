import { prisma } from "@/lib/db";

interface WikipediaPage {
  pageid: number;
  title: string;
  extract: string;
  fullurl: string;
}

interface WikipediaQueryResponse {
  query?: {
    pages?: Record<string, WikipediaPage & { missing?: string }>;
  };
}

interface WikipediaSearchResult {
  title: string;
  pageid: number;
  snippet: string;
}

interface WikipediaSearchResponse {
  query?: {
    search?: WikipediaSearchResult[];
  };
}

function extractPageTitle(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("wikipedia.org")) return null;
    const match = parsed.pathname.match(/\/wiki\/(.+)/);
    return match ? decodeURIComponent(match[1].replace(/_/g, " ")) : null;
  } catch {
    return null;
  }
}

async function fetchWikipediaPage(title: string): Promise<WikipediaPage | null> {
  const params = new URLSearchParams({
    action: "query",
    titles: title,
    prop: "extracts|info",
    explaintext: "1",
    inprop: "url",
    format: "json",
    origin: "*",
  });

  const res = await fetch(
    `https://en.wikipedia.org/w/api.php?${params}`,
    { signal: AbortSignal.timeout(15000) }
  );

  if (!res.ok) return null;

  const data: WikipediaQueryResponse = await res.json();
  const pages = data.query?.pages;
  if (!pages) return null;

  const page = Object.values(pages)[0];
  if (!page || "missing" in page) return null;

  return page;
}

async function searchWikipedia(query: string, limit = 5): Promise<WikipediaSearchResult[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    srlimit: String(limit),
    format: "json",
    origin: "*",
  });

  const res = await fetch(
    `https://en.wikipedia.org/w/api.php?${params}`,
    { signal: AbortSignal.timeout(15000) }
  );

  if (!res.ok) return [];

  const data: WikipediaSearchResponse = await res.json();
  return data.query?.search ?? [];
}

export async function crawlWikipediaSource(sourceId: string): Promise<number> {
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source || source.type !== "WIKIPEDIA") return 0;

  let indexed = 0;

  // If the URL is a specific Wikipedia article, fetch that page
  const pageTitle = extractPageTitle(source.url);

  if (pageTitle) {
    indexed += await indexWikipediaPage(pageTitle, sourceId);
  } else {
    // Treat the URL/name as a search topic and fetch related articles
    const results = await searchWikipedia(source.name);
    for (const result of results) {
      indexed += await indexWikipediaPage(result.title, sourceId);
    }
  }

  // Update last crawled timestamp
  await prisma.source.update({
    where: { id: sourceId },
    data: { lastCrawledAt: new Date() },
  });

  return indexed;
}

async function indexWikipediaPage(title: string, sourceId: string): Promise<number> {
  const page = await fetchWikipediaPage(title);
  if (!page || !page.extract) return 0;

  const url = page.fullurl;

  // Skip if already indexed
  const existing = await prisma.content.findUnique({
    where: { url },
    select: { id: true },
  });
  if (existing) return 0;

  try {
    await prisma.content.create({
      data: {
        title: page.title,
        url,
        sourceId,
        sourceType: "WIKI",
        summary: page.extract.slice(0, 500),
        rawText: page.extract.slice(0, 50000),
        depthLevel: 1,
      },
    });
    return 1;
  } catch {
    return 0;
  }
}
