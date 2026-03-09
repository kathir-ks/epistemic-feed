import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export interface ExtractedContent {
  title: string | null;
  text: string | null;
  excerpt: string | null;
  siteName: string | null;
  links: string[];
}

export async function extractContent(url: string): Promise<ExtractedContent> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; EpistemicFeed/1.0; +https://github.com/epistemic-feed)",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const document = dom.window.document;

  // Extract links before readability strips them
  const links: string[] = [];
  document.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (href) {
      try {
        const absolute = new URL(href, url).href;
        if (
          absolute.startsWith("http") &&
          !absolute.includes("#") &&
          absolute !== url
        ) {
          links.push(absolute);
        }
      } catch {
        // skip invalid URLs
      }
    }
  });

  // Extract main content using Readability
  const reader = new Readability(document);
  const article = reader.parse();

  return {
    title: article?.title ?? document.title ?? null,
    text: article?.textContent ?? null,
    excerpt: article?.excerpt ?? null,
    siteName: article?.siteName ?? null,
    links: [...new Set(links)].slice(0, 100), // dedupe, cap at 100
  };
}
