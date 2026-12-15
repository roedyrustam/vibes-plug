# ai-llm-integration-expert — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Core Architecture Guidelines

#### 1. Hybrid Reasoning & Streaming Token Handling
Modern frontier models emit internal thinking/reasoning tokens during test-time compute:
- **Thinking Token Separation**: Separate internal `<think>` or reasoning chunks from conversational output. Stream reasoning into collapsible UI accordion blocks while presenting clean output to the user.
- **Vercel AI SDK 5.x/6.x Integration**:
  > **Code Blueprint #1** (`typescript`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).
- **Thinking Token Overflow Handling**: If `max_tokens` cuts off reasoning before output generation (e.g., `<think>` block doesn't close), detect missing closing tags and dynamically increase budget/retry or append a forceful closing prompt block.
- **Multi-Provider Thinking Configuration**: Use Anthropic `thinking` parameter (`budgetTokens`), Google `thinkingConfig` (set to `true` with budget logic), and OpenAI reasoning tokens (via `reasoning_effort: "high"`).

#### 2. Model Context Protocol (MCP) — Streamable HTTP & Sampling
Standardize all agent-tool and agent-host communications using MCP specifications:
- **Streamable HTTP Transport**: Modern cloud deployments use Streamable HTTP (bidirectional JSON-RPC streaming over HTTP POST/SSE hybrid) instead of fragile stdio connections.
- **MCP Sampling**: Allow MCP servers to request LLM completions back from the host client, enabling nested agentic tools without distributing API keys to tool servers.
- **Authorization & Security**: Enforce OAuth 2.1 scoped bearer tokens on remote MCP endpoints. Validate all incoming tool inputs using strict Zod schemas.

#### 3. Agentic Memory Architecture
Production AI agents require multi-layered memory:
- **In-Context Working Memory**: Pass recent turn messages within the prompt window.
- **Long-Term Semantic Memory**: Embed user preferences and facts using pgvector (HNSW index) or Qdrant; perform cosine similarity searches.
- **Episodic Memory (Mem0 / Letta (formerly MemGPT))**: Automatically synthesize session checkpoints and index past user decisions for human-like recall.
- **Knowledge Graph Memory**: Maintain structured entity-relationship triples (using Graph DB or relational junction tables) for multi-hop relationship retrieval.

#### 4. Advanced RAG & Late Chunking Pipeline
Build high-precision RAG pipelines:
1. **Document Ingestion**: Chunk semantically (500–1000 tokens) with 10% overlap, or apply *Late Chunking* (chunking after full document contextual embedding).
2. **Embeddings**: Utilize `text-embedding-3-large`, `gemini-embedding-004`, or local `bge-large-en-v1.5`.
3. **Hybrid Search**: Combine dense vector cosine similarity with sparse BM25 / PostgreSQL `tsvector` queries.
4. **Cross-Encoder Reranking**: Reorder top-K candidates using Cohere Rerank 3 or FlashRank before feeding into the prompt.
5. **Context Window vs RAG Decision**: If document sets fit comfortably under 200k tokens and are queried repeatedly, prefer **Native Context Caching** over RAG chunking to eliminate retrieval boundary errors.

#### 5. Continuous Multimodal Streaming (Astra Paradigm)
- **Real-Time Bidirectional Streaming**: Use WebSocket or WebRTC to stream audio and video frames continuously.
- **Gemini Multimodal Live API**: Implement bidirectional audio streams utilizing `BidiGenerateContent` with `setup`, `clientContent`, and `serverContent` events.
- **OpenAI Realtime API**: Connect to `wss://api.openai.com/v1/realtime`, manage session configuration, and process audio delta events.
- **Low Latency Target**: Optimize network and processing paths to maintain sub-200ms response latency.
- **Live Perception Loop Architecture**: Continuously ingest frames, perform reasoning, execute actions, and loop back.
  > **Code Blueprint #2** (`typescript`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 6. Computer-Using Agents (CUA)
- **CUA Architectural Pattern**: Screen capture → Vision model analysis → Action execution (mouse/keyboard) → Verification loop.
- **GUI Automation (OpenAI Operator style)**: Use vision-language models to drive complete OS or browser sessions autonomously.
- **Screen Grounding**: Output exact coordinates (`click at x,y`) based on visual element detection instead of DOM parsing.
- **Multi-Hour Execution**: Ensure robust checkpoint and resume states for tasks spanning hours.
- **Safety Guardrails**: Implement confirmation gates for destructive actions, run in sandboxed execution environments, and build rollback capabilities.
  ```typescript
  // CUA action loop with Playwright + Vision model
  const screenshot = await page.screenshot();
  const action = await getVisionModelAction(screenshot); // Returns { action: 'click', x: 100, y: 200 }
  if (action.action === 'click') {
    await page.mouse.click(action.x, action.y);
  }
  ```

#### 7. Episodic & Spatio-Temporal Memory
- **Memory Hierarchy**: Working memory (context window) → Semantic memory (vector DB) → Episodic memory (temporal event store) → Knowledge graph memory.
- **Spatio-Temporal Awareness**: Track object locations across video frames and sequence temporal events accurately.
- **Persistent Episodic Memory**: Integrate with Letta (formerly MemGPT) to simulate infinite context through paging episodic records.
- **Mem0 Integration**: Automatically extract memory snippets and retrieve relevant past context based on user queries.
- **Memory Consolidation**: Periodically compress short-term observations into long-term summary memories.
  ```typescript
  // Episodic memory storage using Mem0
  import { Mem0 } from 'mem0';
  const mem0 = new Mem0({ apiKey: process.env.MEM0_API_KEY });
  await mem0.add("User prefers dark mode and uses VSCode.", { user_id: "u123" });
  const context = await mem0.search("IDE preferences", { user_id: "u123" });
  ```

#### 8. Narrative Simulation & Character AI (Fable Paradigm)
- **Multi-Agent Narrative Simulation**: Build architectures inspired by Fable Studio's Showrunner/SHOW-1 for emergent storylines.
- **Character Personality Encoding**: Encode Big Five personality traits and emotional valence vectors into the system prompt.
- **State Management**: Persist character states across sessions to maintain long-term memory and relationship development.
- **World-State Consistency**: Enforce consistency using a shared state graph that all agents read and write to.
- **Episodic Generation**: Utilize an autonomous pipeline to generate coherent narrative episodes.
- **Dialogue Coherence**: Constrain inter-agent dialogue to align with narrative constraints and personality logic.
  ```typescript
  // Character agent with personality state
  const characterState = {
    name: 'Elara',
    traits: { openness: 0.8, conscientiousness: 0.9, extraversion: 0.3, agreeableness: 0.7, neuroticism: 0.2 },
    mood: 'contemplative'
  };
  const prompt = `You are ${characterState.name}. Traits: ${JSON.stringify(characterState.traits)}. Current mood: ${characterState.mood}. Respond to the user.`;
  ```

#### 9. FinOps, Context Caching & Dynamic Model Routing
- **Native Context Caching**: Store static system prompts or large codebases in cache (>32k tokens) to reduce costs by up to 90% (Anthropic ephemeral cache, OpenAI prefix cache, Gemini `cachedContent`).
- **Dynamic Model Router**: Route queries based on complexity scoring (prompt length, required schema, reasoning requirements):
  ```typescript
  export function selectOptimalModel(promptLength: number, taskType: 'classification' | 'reasoning' | 'summary') {
    if (taskType === 'classification' || promptLength < 500) {
      return 'gemini-3.8-flash'; // High speed, minimal cost
    }
    return 'gemini-3.1-pro'; // Deep reasoning
  }
  ```
- **Semantic Caching**: Hash query vector embeddings into Redis / vector DB to return cached completions for semantically identical questions before calling LLM APIs.
- **Tenant Token Quotas**: Implement per-tenant token budgeting and alert thresholds to prevent cost overruns.

#### 10. Structured Output & Guardrails
- Utilize native Structured Outputs (`response_format: { type: "json_schema" }`) guaranteed by model token-level grammar masks.
- Use Zod schemas to define tool parameters and final structured entities.
- Implement rate limiting, circuit breakers, and semantic caching (Redis / Upstash vector cache) to prevent runaway recursive tool loops.

