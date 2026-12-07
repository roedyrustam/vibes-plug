import { FRONTEND_GUARD_RULES } from './frontend.mjs';
import { BACKEND_GUARD_RULES } from './backend.mjs';
import { AI_MCP_GUARD_RULES } from './ai-mcp.mjs';
import { SECURITY_COMPLIANCE_GUARD_RULES } from './security-compliance.mjs';
import { DATA_CLOUD_FINTECH_GUARD_RULES } from './data-cloud-fintech.mjs';

export {
  FRONTEND_GUARD_RULES,
  BACKEND_GUARD_RULES,
  AI_MCP_GUARD_RULES,
  SECURITY_COMPLIANCE_GUARD_RULES,
  DATA_CLOUD_FINTECH_GUARD_RULES
};

export const RULE_DOMAINS = Object.freeze({
  frontend: Object.keys(FRONTEND_GUARD_RULES),
  backend: Object.keys(BACKEND_GUARD_RULES),
  'ai-mcp': Object.keys(AI_MCP_GUARD_RULES),
  'security-compliance': Object.keys(SECURITY_COMPLIANCE_GUARD_RULES),
  'data-cloud-fintech': Object.keys(DATA_CLOUD_FINTECH_GUARD_RULES)
});

export const SKILL_GUARD_RULES = Object.freeze({
  ...FRONTEND_GUARD_RULES,
  ...BACKEND_GUARD_RULES,
  ...AI_MCP_GUARD_RULES,
  ...SECURITY_COMPLIANCE_GUARD_RULES,
  ...DATA_CLOUD_FINTECH_GUARD_RULES
});
