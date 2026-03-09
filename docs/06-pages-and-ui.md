# Pages and UI Design

## Page Map

```
/                     -> redirect to /feed
/feed                 -> Main feed view
/feed/[id]            -> Content detail + Q&A chat
/graph                -> Knowledge graph visualization
/explore              -> Search and browse knowledge base
/sources              -> Manage content sources
/settings             -> App configuration
```

## Page Details

### /feed - Main Feed

The primary interface. A scrollable list of content cards, each showing:

```
+----------------------------------------------------------+
| [depth badge: L2]  [category: INTEREST]                   |
|                                                           |
| How the Linux CFS Scheduler Actually Works                |
|                                                           |
| A deep dive into the Completely Fair Scheduler, its       |
| red-black tree implementation, and how it handles...      |
|                                                           |
| Source: blog.example.com  |  5 min read                   |
|                                                           |
| Topics: [Operating Systems] [Scheduling]                  |
|                                                           |
| [Read]  [Bookmark]  [Ask a Question]  [Skip]             |
+----------------------------------------------------------+
```

**Interactions:**
- Click "Read" -> opens /feed/[id]
- Click "Bookmark" -> saves for later
- Click "Ask a Question" -> opens Q&A on /feed/[id]
- Click "Skip" -> marks as skipped, removed from feed
- Scroll past without action -> not tracked (only explicit actions)

**Feed controls:**
- Filter by category (Interest / Adjacent / Serendipitous)
- Filter by depth level
- "Refresh" to pull new items from the queue
- "Explore more like this" on any card

### /feed/[id] - Content Detail + Q&A

Split layout:

```
+-----------------------------------+------------------------+
|                                   |                        |
|  Content View                     |  Q&A Chat Panel        |
|                                   |                        |
|  Title: How the Linux CFS...     |  You: How does this    |
|                                   |  compare to the O(1)   |
|  [Original source link]          |  scheduler?            |
|                                   |                        |
|  AI Summary:                      |  AI: The O(1) scheduler|
|  The CFS scheduler uses a        |  used static priority  |
|  red-black tree to maintain...    |  arrays with...        |
|                                   |                        |
|  Related Concepts:                |  You: What about       |
|  [Virtual Memory] [Context Switch]|  real-time scheduling? |
|                                   |                        |
|  Depth: [L1] [L2*] [L3]          |  AI: Linux provides    |
|  (click to change depth)         |  SCHED_FIFO and...     |
|                                   |                        |
|  [Go Deeper] [Mark as Learned]   |  [Type a question...]  |
+-----------------------------------+------------------------+
```

**Interactions:**
- Read the AI summary or click through to the original source
- Ask follow-up questions in the chat panel
- Click depth levels to get simpler or more detailed explanations
- "Go Deeper" triggers AI to explain at the next depth level
- "Mark as Learned" strengthens related graph nodes
- Related concepts are clickable -> navigate to graph or search

### /graph - Knowledge Graph Explorer

Interactive force-directed graph visualization.

```
+----------------------------------------------------------+
|  Search: [________________]  Filters: [Topics] [Concepts] |
|                                                           |
|        (O) Thermodynamics                                 |
|       / |                                                 |
|    (o)  (o) Entropy -------- (o) Shannon Entropy          |
|    Heat  |                    |                           |
|  Engines |         (O) Information Theory                 |
|          |        / |                                     |
|    (o) Carnot   (o) (o) Channel Capacity                  |
|    Cycle                                                  |
|                  (O) Operating Systems                    |
|                 / | \                                     |
|              (o) (o) (o)                                  |
|                                                           |
|  [Legend: O=topic o=concept, size=strength]               |
+----------------------------------------------------------+
```

**Interactions:**
- Pan and zoom to navigate
- Click a node: shows details panel (description, strength, linked content)
- Click "Explore" on a node: shows related content and suggestions
- Click "Ask" on a node: opens Q&A about that concept
- Hover an edge: shows relationship type and weight
- Search filters the graph to matching nodes and their neighborhoods

### /explore - Search & Browse

Full-text search across all indexed content and knowledge nodes.

```
+----------------------------------------------------------+
|  Search: [how do compilers optimize____________] [Search] |
|                                                           |
|  Results:                                                 |
|                                                           |
|  Concepts:                                                |
|  - Compiler Optimization (strength: 0.3)                  |
|  - Tail Call Optimization (strength: 0.1)                 |
|                                                           |
|  Content:                                                 |
|  - "LLVM Optimization Passes Explained" (L2, read)        |
|  - "How GCC Optimizes Switch Statements" (L3, unread)     |
|  - "Intro to Compiler Design" (L1, read)                  |
|                                                           |
|  [Filter: Read/Unread] [Filter: Depth] [Sort: Relevance] |
+----------------------------------------------------------+
```

### /sources - Source Management

Add, configure, and monitor content sources.

```
+----------------------------------------------------------+
|  Content Sources                         [+ Add Source]   |
|                                                           |
|  Active Sources:                                          |
|  +------------------------------------------------------+|
|  | RSS: Eli Bendersky's Blog          Last: 2h ago  [x] ||
|  | RSS: Julia Evans                   Last: 4h ago  [x] ||
|  | arxiv: cs.OS, cs.PL               Last: 6h ago  [x] ||
|  | YouTube: Ben Eater                 Last: 1d ago  [x] ||
|  | HN: Top stories (>100 points)     Last: 1h ago  [x] ||
|  | Reddit: r/osdev, r/compsci        Last: 3h ago  [x] ||
|  +------------------------------------------------------+|
|                                                           |
|  SearXNG Status: Running (localhost:8080)                 |
|  Snowball Crawling: Enabled (max depth: 2)               |
|                                                           |
|  Discovery Stats:                                         |
|  - Total indexed: 1,247 items                            |
|  - This week: 83 new items                               |
|  - Pending in queue: 12                                  |
+----------------------------------------------------------+
```

### /settings - Configuration

```
+----------------------------------------------------------+
|  Settings                                                 |
|                                                           |
|  AI Providers:                                            |
|  +------------------------------------------------------+|
|  | Claude API    Key: sk-...xxx   Status: Active    [x] ||
|  | OpenAI API    Key: sk-...xxx   Status: Active    [x] ||
|  | Ollama        URL: localhost    Status: Running   [x] ||
|  +------------------------------------------------------+|
|                                                           |
|  Task Assignment:                                         |
|  | Scoring/Filtering:  [Ollama - llama3]                 ||
|  | Summarization:      [Claude - haiku]                  ||
|  | Explanation/Chat:   [Claude - opus]                   ||
|                                                           |
|  Feed Settings:                                           |
|  | Interest ratio:     [===70%===|--]                    ||
|  | Adjacent ratio:     [=15%=|------]                    ||
|  | Serendipitous:      [=15%=|------]                    ||
|  | Feed refresh:       [Every 4 hours]                   ||
|                                                           |
|  Discovery Settings:                                      |
|  | SearXNG URL:        [http://localhost:8080]           ||
|  | Snowball max depth: [2]                               ||
|  | Snowball max pages: [10]                              ||
|  | Crawl rate limit:   [1 req/sec]                       ||
|                                                           |
|  Daily Budget:                                            |
|  | Claude:  $0.50/day  [===$0.23 used===|----]           ||
|  | OpenAI:  $0.30/day  [=$0.05 used=|--------]           ||
+----------------------------------------------------------+
```

## Theme

- Dark mode by default (via next-themes), light mode toggle
- Clean, minimal design focused on readability
- Monospace font for code/technical content
- KaTeX rendering for mathematical formulas in content and AI responses

## Responsive Design

- Desktop-first (this is a deep learning tool, not a mobile app)
- Tablet-friendly for the feed view
- Graph visualization works best on desktop
