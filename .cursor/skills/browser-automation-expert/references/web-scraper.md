# web-scraper (Consolidated into `browser-automation-expert`)

# Agentic Web Scraper Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 1 & Phase 5 - Extraction & Data Pipelines) to gather web data.
- **Downstream Cooperating Skills**:
  - `browser-automation-expert` — Hardcore anti-bot evasion, stealth Playwright execution, and Cloudflare bypass.
  - `ai-llm-integration-expert` — LLM schema-driven structured data extraction from DOM markdown.
  - `deep-research-analyst` — Feed extracted web sources to multi-source evidence synthesis.
  - `data-pipeline-etl-expert` — Ingest extracted datasets into transformation and analytics storage.
  - `session-memory-manager` — Cache scraped web structures and extraction progress checkpoints.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `website-design-cloner`, `search-engine-expert`

### Description
Advanced Agentic Web Scraping utilizing modern multi-strategy data extraction. Leverages **Crawl4AI v4** and **Firecrawl** to convert raw DOMs into LLM-friendly Markdown. Implements Agentic Extraction loops where the LLM guides the scraper dynamically based on page state. Incorporates strategies for bypassing anti-bot measures (Cloudflare Turnstile, Datadome) and navigating dynamic Shadow DOMs.

### Hard Guardrails (Declarative Invariants)
- **Stealth Browser Identity & Anti-Bot Evasion**: Direct automated scraping requests using default unmasked client user-agents (e.g. raw `axios`, unconfigured `python-requests`, standard unpatched Playwright) against protected endpoints without proxy rotation and fingerprint masking are strictly prohibited.
- **Concurrency Throttling & Rate Invariant**: Batch scraping loops must enforce explicit concurrency limits ($C \le 5$ default) with rate limiting and exponential backoff; unbounded `Promise.all(urls.map(scrape))` or thread hammering is banned.
- **Clean Markdown DOM Transformation**: Scraping pipelines destined for LLM ingestion must sanitize and strip inline scripts, style tags, SVG path data, and tracking pixels, converting DOM trees into structured Markdown (`Crawl4AI` / `Firecrawl`).
- **Robots & Terms Compliance Gate**: Scraping workflows must parse `robots.txt` disallow rules and honor HTTP `429 Too Many Requests` / `Retry-After` headers immediately without retry bombardment.

### Non-Functional Requirements (NFR Contract)
- **DOM-to-Markdown Signal Ratio**: Content extraction fidelity must maintain $\ge 95\%$ signal-to-noise ratio without phantom HTML artifacts.
- **Memory Safety & Worker Recycling**: Scraping batch workers must release browser context pages immediately after extraction to keep process RSS $< 512\text{ MB}$.

### Trigger Conditions
- Extracting structured data from websites for analysis, training data, or content pipelines.
- Scraping dynamic JavaScript-rendered pages and complex SPAs.
- Converting web pages to clean Markdown for LLM context or RAG pipelines.
- Dealing with anti-bot protections or complex Shadow DOM architectures during scraping.
- Implementing an automated agentic data extraction loop.

### Extracting DOM into LLM-Friendly Markdown
Use **Crawl4AI v4** for high-performance async extraction and **Firecrawl** for seamless LLM-ready conversion.

**Crawl4AI v4 (Async Python):**
```python
import asyncio
from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig, CacheMode

async def extract_markdown(url: str):
    config = BrowserConfig(headless=True, bypass_csp=True)
    run_config = CrawlerRunConfig(
        cache_mode=CacheMode.ENABLED,
        remove_overlay_elements=True,
        word_count_threshold=50
    )
    
    async with AsyncWebCrawler(config=config) as crawler:
        result = await crawler.arun(url=url, config=run_config)
        # Returns clean, AI-optimized markdown ready for LLM consumption
        return result.markdown.fit_markdown
```

**Firecrawl (Managed API):**
```python
from firecrawl import FirecrawlApp
from pydantic import BaseModel

app = FirecrawlApp(api_key="fc-xxxx")

class ExtractionSchema(BaseModel):
    title: str
    content: str
    key_metrics: list[str]

# Single API call to extract structured data based on JSON schema
result = app.scrape_url(
    "https://example.com/data",
    formats=["extract", "markdown"],
    extract={"schema": ExtractionSchema.model_json_schema()}
)
print(result.markdown) # Clean markdown
print(result.extract)  # Structured JSON
```

### Anti-Bot Bypass & Shadow DOMs
Scraping modern web apps requires bypassing anti-bot measures like Cloudflare Turnstile and Datadome, as well as accessing deeply nested elements.

1. **Anti-Bot Bypass (Cloudflare Turnstile, Datadome):**
   - **Residential Proxies:** Rotate high-quality residential IPs to avoid datacenter IP bans.
   - **Browser Fingerprinting:** Use tools like `playwright-stealth` or specialized stealth browsers (e.g., Undetected ChromeDriver, Curl-Impersonate) to mask automated fingerprints (WebGL, Canvas, User-Agent).
   - **Human-like Interaction:** Introduce random delays, simulate realistic mouse movements, and handle CAPTCHAs via third-party solving services only when necessary.
2. **Dynamic Shadow DOMs:**
   - Use CSS piercing selectors or JavaScript execution to penetrate the Shadow Root.
   - Example (Playwright): `await page.locator('my-web-component >> css=.internal-element').text_content()`
   - Recursively traverse the DOM tree injecting scripts to extract content from encapsulated components.

### Agentic Extraction Loops
Implement an autonomous loop where an LLM guides the scraper based on the current page state, rather than relying on brittle CSS selectors.

1. **Observe:** The scraper extracts the current DOM into clean Markdown.
2. **Analyze:** The LLM analyzes the Markdown to identify necessary data or the next interaction step (e.g., "Click the 'Load More' button").
3. **Act:** The LLM issues a command (extract data, navigate, click, fill form).
4. **Loop:** Repeat until the extraction goal is met.

```python
async def agentic_scrape_loop(url: str, goal: str):
    current_url = url
    while True:
        markdown_content = await extract_markdown(current_url)
        # LLM analyzes state and decides next action
        action = await llm_decide_action(markdown_content, goal)
        
        if action.type == "COMPLETE":
            return action.extracted_data
        elif action.type == "CLICK":
            await click_element(action.target_selector)
        elif action.type == "NAVIGATE":
            current_url = action.new_url
```

### Ethical Scraping Checklist
- [ ] Check `robots.txt` and respect `Disallow` rules.
- [ ] Implement rate limiting.
- [ ] Use descriptive `User-Agent` headers.
- [ ] Do not scrape personal/private data without consent.

---


---
