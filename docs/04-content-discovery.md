# Content Discovery Pipeline

## Overview

The content discovery system finds, evaluates, and indexes content from across
the internet. It operates in three tiers, each with different frequency,
cost, and discovery characteristics.

## Architecture

```
Knowledge Graph + Recent Interactions
         |
         v
+--------------------+
| Query Generator    |  AI generates search queries from graph state
| (AI Operation)     |  e.g., "cache coherence MESI protocol explained"
+--------+-----------+
         |
         v
+--------------------------------------------+
|           DISCOVERY TIERS                   |
|                                            |
|  TIER 1: Structured APIs (every few hours) |
|    - arxiv API                             |
|    - Wikipedia API                         |
|    - Hacker News (Algolia API)             |
|    - Reddit API                            |
|    - Stack Exchange API                    |
|    - Semantic Scholar API                  |
|    - Lobste.rs (RSS)                       |
|    - GitHub awesome-* lists                |
|    - Configured RSS/Atom feeds             |
|                                            |
|  TIER 2: Open Web (1-2 times daily)       |
|    - SearXNG meta-search                   |
|      (queries Google, Bing, DDG, Brave)    |
|    - Returns blogs, articles, tutorials    |
|                                            |
|  TIER 3: Snowball Crawling (on engagement) |
|    - Follow outbound links from quality    |
|      content the user has read             |
|    - Evaluate linked pages                 |
|    - Index good ones, follow their links   |
+--------+-----------------------------------+
         |
         v
+--------------------+
| Content Processor  |
|  - Extract text    |
|  - Deduplicate     |
|  - AI: summarize   |
|  - AI: score quality|
|  - AI: score relevance|
|  - AI: classify depth|
|  - AI: extract concepts|
|  - Link to graph   |
+--------+-----------+
         |
         v
+--------------------+
| Content Store      |
| (Prisma DB)        |
+--------------------+
```

## Tier 1: Structured Sources

These are reliable, free APIs with well-structured data.

### arxiv API
- Endpoint: `http://export.arxiv.org/api/query`
- Query by: subject category, keyword search
- Rate limit: respectful usage, no hard limit
- Returns: paper title, abstract, authors, PDF link

### Wikipedia API
- Endpoint: `https://en.wikipedia.org/w/api.php`
- Query by: search terms, category members
- Rate limit: none for reasonable usage
- Returns: article text, links, categories

### Hacker News (Algolia)
- Endpoint: `https://hn.algolia.com/api/v1/search`
- Query by: keyword, date range, points threshold
- Rate limit: 10,000 requests/hour
- Returns: stories with URLs, points, comments

### Reddit API
- Endpoint: `https://oauth.reddit.com`
- Query by: subreddit, search within subreddit
- Rate limit: 100 requests/minute (with OAuth)
- Useful subreddits: r/programming, r/compsci, r/math, r/physics,
  r/osdev, r/electronics, r/engineering, r/philosophy

### Stack Exchange API
- Endpoint: `https://api.stackexchange.com/2.3`
- Query by: tagged questions, search
- Rate limit: 300 requests/day (without key), 10,000 with key (free)
- Sites: stackoverflow, math, physics, cs, electronics, philosophy

### Semantic Scholar API
- Endpoint: `https://api.semanticscholar.org/graph/v1`
- Query by: keyword, paper ID, author
- Rate limit: 100 requests/second
- Returns: papers with citation graph, abstracts, references

### Lobste.rs
- RSS feed: `https://lobste.rs/rss`
- High-quality tech links, similar to HN but smaller/curated

### GitHub
- Search API for awesome-* lists and technical repos
- Rate limit: 30 requests/minute (unauthenticated), 5000/hour (authenticated)

### Configured RSS/Atom Feeds
- User adds feeds manually via the Sources page
- Standard RSS/Atom parsing
- Examples: specific blogs, newsletters, publication feeds

## Tier 2: SearXNG Meta-Search

### What is SearXNG
SearXNG is a self-hosted, open-source meta-search engine that aggregates
results from 70+ search engines (Google, Bing, DuckDuckGo, Brave, etc.)
without API keys or costs.

### Deployment
- Run as a Docker container alongside the app
- `docker run -d -p 8080:8080 searxng/searxng`
- Configure to use desired engines in `settings.yml`

### Usage
- JSON API: `GET http://localhost:8080/search?q=...&format=json`
- Query construction: AI generates queries from knowledge graph
- Frequency: 1-2 times daily to stay within polite usage limits
- Results: URLs with titles and snippets

### Query Strategy
The AI query generator creates queries like:
- Topic-based: "how Linux scheduler CFS works internally"
- Concept-based: "Carnot cycle efficiency derivation"
- Gap-filling: "prerequisites for understanding type theory"
- Adjacent: "applications of information theory in biology"
- Serendipitous: broader, more exploratory queries

## Tier 3: Snowball Crawling

### Trigger
When the user reads a piece of content (Interaction with action = READ or
DEEP_DIVED), the system examines the content's outbound links.

### Process
1. Extract all outbound URLs from the content's raw HTML/text
2. Filter out known junk (social media, ads, navigation links)
3. For each candidate URL:
   a. Fetch the page
   b. Extract main content (readability extraction)
   c. AI: score quality (reject if < threshold)
   d. AI: score relevance to user's graph
   e. If quality + relevance pass threshold:
      - Index the content
      - Link to knowledge graph
      - Add its outbound links to the candidate queue (depth + 1)
4. Max crawl depth: 2 (links from the original, then one more hop)
5. Max pages per snowball: 10 (prevent runaway crawling)
6. Rate limiting: 1 request per second, respect robots.txt

### Quality Signals
- Content length (too short = thin, too long = maybe documentation)
- Presence of code blocks, formulas, diagrams (signals technical depth)
- Author information present
- Not behind a paywall
- Not primarily navigation/index pages

## Feed Generation

### Schedule
- Run periodically (every few hours or configurable)
- Also re-score on demand when the user opens the feed

### Scoring
Each content item gets two scores:

**Relevance Score (0.0 - 1.0)**
- Based on overlap between content concepts and user's knowledge graph
- Weighted by node strength (topics you engage with more score higher)
- Recent interactions boost related topics

**Novelty Score (0.0 - 1.0)**
- Based on how new/unfamiliar the concepts are
- Content covering well-known nodes scores lower
- Content introducing new concepts scores higher

### Feed Composition
- ~70% INTEREST: high relevance, moderate novelty
- ~15% ADJACENT: moderate relevance, high novelty (one hop from interests)
- ~15% SERENDIPITOUS: low relevance, high novelty (new territory)

### Feed Queue
- Generated feed items go into the FeedItem table
- Marked as `served: false` initially
- When user opens the feed, unserved items are pulled and marked served
- Old served items are archived (not deleted, for history)

## Content Processing

When any tier discovers new content, it goes through a standard pipeline:

1. **Fetch** - Download the page
2. **Extract** - Pull main content text (strip nav, ads, boilerplate)
3. **Deduplicate** - Check URL uniqueness, fuzzy-match title/content
4. **Summarize** - AI generates a concise summary
5. **Score Quality** - AI rates content quality
6. **Score Relevance** - AI rates relevance to user's graph
7. **Classify Depth** - AI determines depth level (1/2/3)
8. **Extract Concepts** - AI identifies topics and concepts covered
9. **Link to Graph** - Create/strengthen KnowledgeNode entries and ContentNode links
10. **Queue for Feed** - Create FeedItem if scores pass thresholds
