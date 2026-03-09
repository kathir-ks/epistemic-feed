# AI Layer Design

## Principle

The AI layer is provider-agnostic. Business logic interacts with a unified
interface, and the underlying model (Claude, OpenAI, Ollama, etc.) is
configurable per-task.

## Architecture

```
Business Logic (services)
    |
    v
AI Gateway (lib/ai/index.ts)
    |--- resolves provider from config
    |--- normalizes request/response
    |--- handles retries, rate limits
    |
    +---> ClaudeProvider    (Anthropic API)
    +---> OpenAIProvider    (OpenAI API)
    +---> OllamaProvider    (local models via HTTP)
```

## Provider Interface

```typescript
interface AIProvider {
  complete(params: CompletionParams): Promise<CompletionResult>
  stream(params: CompletionParams): AsyncIterable<StreamChunk>
  embed?(text: string): Promise<number[]>
}

interface CompletionParams {
  system?: string
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
  maxTokens?: number
  temperature?: number
}

interface CompletionResult {
  content: string
  usage?: { inputTokens: number; outputTokens: number }
}
```

## AI Operations

These are high-level functions built on top of the provider interface.
Each operation is a prompt template + post-processing logic.

### 1. summarize(content: string): string
- Input: raw text of an article/paper
- Output: concise summary (2-3 paragraphs)
- Model preference: mid-tier (cost-effective, runs often)

### 2. extractConcepts(content: string): ConceptExtraction[]
- Input: raw text
- Output: list of concepts with names, descriptions, and depth levels
- Used when indexing new content to link it to the knowledge graph
- Model preference: mid-tier

### 3. scoreRelevance(content: string, userInterests: Node[]): number
- Input: content summary + user's top interest nodes
- Output: relevance score 0.0 - 1.0
- Model preference: small/local (runs frequently during crawling)

### 4. scoreQuality(content: string): number
- Input: raw text or summary
- Output: quality score 0.0 - 1.0 (filters spam, SEO junk, thin content)
- Model preference: small/local

### 5. suggestConnections(concept: Node, graph: Node[]): Edge[]
- Input: a new concept node + existing graph nodes
- Output: suggested edges with types and weights
- Used when new nodes are added to the graph
- Model preference: mid-tier

### 6. explain(concept: string, depth: number, knownConcepts: Node[]): string
- Input: concept name, desired depth level, what the user already knows
- Output: explanation tailored to the user's knowledge
- This is the variable-depth feature
- Model preference: best available (user-triggered, quality matters)

### 7. chat(messages: Message[], context: { content?: Content, node?: Node, graph: Node[] }): string
- Input: conversation history + context (feed item or concept being discussed)
- Output: AI response with awareness of the user's knowledge graph
- This powers the Q&A / follow-up learning feature
- Model preference: best available (user-triggered)

### 8. generateSearchQueries(graph: Node[], recentInteractions: Interaction[]): string[]
- Input: knowledge graph state + recent user activity
- Output: search queries for content discovery
- Used by the crawler to know what to search for
- Model preference: mid-tier

### 9. classifyDepth(content: string): number
- Input: raw text
- Output: depth level (1, 2, or 3)
- Model preference: small/local

## Model Assignment (configurable)

| Task                 | Default Assignment | Rationale                      |
| -------------------- | ------------------ | ------------------------------ |
| scoreRelevance       | local (Ollama)     | Runs often, needs to be fast   |
| scoreQuality         | local (Ollama)     | Runs often, needs to be fast   |
| classifyDepth        | local (Ollama)     | Simple classification          |
| summarize            | mid-tier API       | Needs good language, moderate cost |
| extractConcepts      | mid-tier API       | Needs understanding, moderate cost |
| suggestConnections   | mid-tier API       | Needs graph reasoning          |
| generateSearchQueries| mid-tier API       | Needs creativity               |
| explain              | best API           | User-facing, quality critical  |
| chat                 | best API           | User-facing, quality critical  |

The user can override any of these assignments in settings.

## Rate Limiting and Cost Control

- Track token usage per provider per day
- Configurable daily budget caps per provider
- Fallback chain: if primary provider is over budget, fall back to next
- Local models (Ollama) have no cost, used as default fallback
