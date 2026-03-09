# Tech Stack

## Language

- **TypeScript** - Full-stack, type safety across frontend, API, and background jobs

## Framework

- **Next.js 16** (App Router) - SSR, API routes, React Server Components, middleware

## Frontend

| Package              | Version  | Purpose                                |
| -------------------- | -------- | -------------------------------------- |
| react                | ^19.2.4  | UI library                             |
| react-dom            | ^19.2.4  | React DOM renderer                     |
| tailwindcss          | ^4.1.18  | Utility-first CSS framework            |
| @tailwindcss/postcss | (dev)    | PostCSS integration for Tailwind v4    |
| postcss              | ^8.5.6   | CSS processing                         |
| lucide-react         | ^0.563.0 | Icon library                           |
| next-themes          | ^0.4.6   | Dark/light mode theming                |
| katex                | ^0.16.28 | Math formula rendering                 |
| react-katex          | ^3.1.0   | React wrapper for KaTeX                |
| react-force-graph-2d | latest   | Interactive force-directed graph viz   |
| @tanstack/react-query| ^5.90.20 | Client-side data fetching and caching  |
| date-fns             | ^4.1.0   | Date formatting and manipulation       |

## Backend

| Package              | Version     | Purpose                              |
| -------------------- | ----------- | ------------------------------------ |
| next                 | ^16.1.6     | Framework (API routes, SSR)          |
| @prisma/client       | ^7.3.0      | Database ORM (runtime)               |
| prisma               | (dev)       | Database ORM (CLI, migrations)       |
| next-auth            | ^5.0.0-beta | Authentication                       |
| zod                  | ^4.3.6      | Request validation, schema inference |
| bcryptjs             | ^3.0.3      | Password hashing                     |
| slugify              | ^1.6.6      | URL-safe slug generation             |

## AI Layer

| Package              | Purpose                              |
| -------------------- | ------------------------------------ |
| @anthropic-ai/sdk    | Claude API provider                  |
| openai               | OpenAI API provider                  |
| (Ollama via HTTP)    | Local model provider (no SDK needed) |

## Content Discovery & Processing

| Package              | Purpose                              |
| -------------------- | ------------------------------------ |
| rss-parser           | Parse RSS and Atom feeds             |
| @mozilla/readability | Extract article content from HTML    |
| jsdom                | DOM environment for readability      |
| node-cron            | Schedule background crawl jobs       |

## Database

- **SQLite** for development (zero config, file-based)
- **PostgreSQL** for production (scalable, full-text search)
- Managed via Prisma migrations

## Graph Visualization

- **react-force-graph-2d** - React wrapper around force-directed graph
  - Force-directed layout with physics simulation
  - Interactive: pan, zoom, click, hover
  - Node sizing by strength
  - Edge coloring by type
  - Supports large graphs efficiently

## Dev Dependencies

| Package              | Purpose                              |
| -------------------- | ------------------------------------ |
| typescript           | ^5.9.3 - Type checking               |
| @types/node          | ^25.2.1 - Node.js type definitions   |
| @types/react         | ^19.2.13 - React type definitions    |
| @types/react-dom     | React DOM type definitions           |
| prisma               | Prisma CLI for migrations            |
| @tailwindcss/postcss | Tailwind PostCSS plugin              |

## Infrastructure (self-hosted)

| Service   | Purpose                                    |
| --------- | ------------------------------------------ |
| SearXNG   | Self-hosted meta-search engine (Docker)    |
|           | Aggregates Google, Bing, DDG, Brave, etc.  |
|           | JSON API at localhost:8080                 |
|           | Zero cost, unlimited queries              |
