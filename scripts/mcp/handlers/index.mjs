/**
 * scripts/mcp/handlers/index.mjs
 * Unified lazy-loaded MCP tool handler dispatch map.
 */

import { CORE_TOOL_HANDLERS } from './core-tools.mjs';
import { PLATFORM_TOOL_HANDLERS } from './platform-tools.mjs';
import { WORKFLOW_TOOL_HANDLERS } from './workflow-tools.mjs';

export const MCP_TOOL_HANDLERS = Object.freeze({
  ...CORE_TOOL_HANDLERS,
  ...PLATFORM_TOOL_HANDLERS,
  ...WORKFLOW_TOOL_HANDLERS
});
