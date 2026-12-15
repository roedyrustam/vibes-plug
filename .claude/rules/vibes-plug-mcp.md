# Vibes-Plug & XERJ MCP Tools Guide for Claude

Claude natively connects to the MCP servers configured in `.claude/mcp.json` (or claude.desktop_config.json).

## Active MCP Tools
- `vibes_critic_validate`: Run deep Critic-in-the-Loop audits on files against anti-slop rules before committing.
- `vibes_eval_sql`: Safely simulate, parse, and dry-run PostgreSQL DDL migrations in-memory.
- `vibes_ast_query`: Query symbol definitions, call graphs, and blast-radius across TypeScript and JavaScript.
- `vibes_verify_invariants`: Verify state machine invariants (e.g. billing statuses, order transitions).
- `vibes_visual_audit`: Audit rendered UI elements against Pillar 7 rules (borders, padding, contrast, 5-state contract).
- `vibes_get_skill` / `vibes_list_skills`: Fetch skill micro-slices (`mode: "compact"`, `<350t/slice`) or full instructions with automatic `SKILL_ALIASES` resolution.
- `vibes_skill_dispatch`: Execute deterministic Skill-as-a-Tool (SaaT) actions (`audit`, `eval`, `verify`, `generate`, `blueprint`, `chain`) across all 160 skills.
- `vibes_tool_profile`: Dynamically mask and select tool profiles (`core` default, `frontend`, `backend`, `security`, `ai-mcp`, `full`) to slash context tokens.
