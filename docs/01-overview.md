# Epistemic Feed - System Overview

## Vision

A personal AI-powered knowledge discovery and learning platform that helps you
explore deep technical and theoretical topics across domains. It combines a
curated content feed, a growing knowledge graph, and interactive AI-driven Q&A
to turn passive reading into active, connected learning.

## Core Principles

1. **Real content first** - The feed is powered by real human-written content from
   the internet. AI-generated content is secondary and on-demand only.
2. **Depth over breadth** - The system favors deep, technical content over surface-level
   summaries. Variable depth lets you go as deep as you want.
3. **Organic discovery** - Content is discovered through a combination of structured
   APIs, meta-search (SearXNG), and snowball crawling that follows links from
   quality sources.
4. **Personal knowledge graph** - Every piece of content strengthens a graph of
   topics and concepts that represents what you know and how ideas connect.
5. **AI as assistant, not author** - AI scores, summarizes, connects, and explains.
   It does not pretend to be a primary source.

## Target User

Single user (the developer) for now. The data model is designed to support
multi-tenancy in the future without a rewrite.

## Tech Stack

| Layer            | Technology                          |
| ---------------- | ----------------------------------- |
| Frontend         | Next.js 16, React 19, Tailwind CSS 4 |
| UI Components    | lucide-react, react-katex, next-themes |
| API              | Next.js API Routes (App Router)     |
| Database         | Prisma 7 + SQLite (dev) / PostgreSQL (prod) |
| Auth             | NextAuth v5                         |
| Data Fetching    | TanStack React Query                |
| Validation       | Zod 4                               |
| AI Layer         | Generic provider (Claude / OpenAI / Ollama) |
| Content Discovery| SearXNG (self-hosted) + snowball crawler |
| Background Jobs  | Node.js cron / scheduled tasks      |

## High-Level Architecture

```
+------------------------------------------------------+
|                   Next.js Frontend                    |
|  +----------+ +-----------+ +--------+ +-----------+ |
|  |   Feed   | |  Graph    | |  Q&A   | |  Sources  | |
|  |   View   | | Explorer  | |  Chat  | |  Manager  | |
|  +----------+ +-----------+ +--------+ +-----------+ |
+-------------------------+----------------------------+
                          |
+-------------------------v----------------------------+
|                 Next.js API Routes                    |
|  /api/feed  /api/graph  /api/chat  /api/content      |
|  /api/crawl  /api/search  /api/sources               |
+--------+---------------+-----------------+-----------+
         |               |                 |
   +-----v------+  +-----v------+   +------v---------+
   |  AI Layer  |  |   Prisma   |   |   Background   |
   | (Generic)  |  |  Database  |   |    Crawler     |
   |            |  |            |   |   + Indexer    |
   | - Score    |  | - Content  |   |               |
   | - Summarize|  | - Graph    |   | - SearXNG     |
   | - Explain  |  | - Feed     |   | - Snowball    |
   | - Q&A      |  | - History  |   | - RSS/APIs    |
   | - Connect  |  |            |   |               |
   +------------+  +------------+   +---------------+
```
