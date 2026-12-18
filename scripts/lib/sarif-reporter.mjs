#!/usr/bin/env node
/**
 * scripts/lib/sarif-reporter.mjs
 * SARIF v2.1.0 & GitHub Actions Annotation Formatter for Vibes-Plug Guardrails.
 *
 * Converts Vibes-Plug findings (from `run-guard.mjs` or `evaluateContextualSkillGuards()`)
 * into spec-compliant SARIF 2.1.0 JSON for GitHub Code Scanning / PR inline annotations,
 * or lightweight GitHub Actions workflow commands (`::error`, `::warning`).
 */

export const SARIF_SCHEMA_URI = 'https://json.schemastore.org/sarif-2.1.0.json';
export const SARIF_VERSION = '2.1.0';

function normalizeSeverityToSarifLevel(severity = 'WARN') {
  const s = String(severity || '').toUpperCase();
  if (s === 'ERROR' || s === 'CRITICAL' || s === 'HIGH') return 'error';
  if (s === 'INFO' || s === 'NOTE' || s === 'LOW') return 'note';
  return 'warning';
}

function normalizeSeverityToGithubCommand(severity = 'WARN') {
  const s = String(severity || '').toUpperCase();
  if (s === 'ERROR' || s === 'CRITICAL' || s === 'HIGH') return 'error';
  if (s === 'INFO' || s === 'NOTE' || s === 'LOW') return 'notice';
  return 'warning';
}

function escapeGithubValue(value = '') {
  return String(value)
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A');
}

function escapeGithubProperty(value = '') {
  return escapeGithubValue(value)
    .replace(/:/g, '%3A')
    .replace(/,/g, '%2C');
}

function normalizeArtifactUri(filePath = '') {
  if (!filePath) return 'workspace';
  return String(filePath).replace(/\\/g, '/').replace(/^\.\//, '');
}

/**
 * Converts an array of Vibes-Plug findings into a SARIF v2.1.0 report object.
 * @param {Array<Object>} findings
 * @param {Object} [options]
 * @param {string} [options.toolName='Vibes-Plug Guard']
 * @param {string} [options.toolVersion='5.2.0']
 * @param {string} [options.informationUri='https://github.com/roedyrustam/vibes-plug']
 * @param {string} [options.defaultUri='workspace']
 * @returns {Object}
 */
export function toSarifReport(findings = [], options = {}) {
  const toolName = options.toolName || 'Vibes-Plug Guard';
  const toolVersion = options.toolVersion || '5.2.0';
  const informationUri = options.informationUri || 'https://github.com/roedyrustam/vibes-plug';
  const defaultUri = options.defaultUri || 'workspace';

  const rulesMap = new Map();
  const results = [];

  for (const item of findings) {
    if (!item || typeof item !== 'object') continue;
    const ruleId = String(item.ruleId || item.id || 'VIBES_GUARD_RULE');
    const level = normalizeSeverityToSarifLevel(item.severity);
    const shortName = String(item.name || item.title || ruleId);
    const remediation = String(item.remediation || item.error || '').trim();
    const uri = normalizeArtifactUri(item.file || item.filePath || defaultUri);
    const lineNum = Number.isInteger(item.line) && item.line > 0 ? item.line : 1;

    if (!rulesMap.has(ruleId)) {
      const ruleDef = {
        id: ruleId,
        name: ruleId,
        shortDescription: { text: shortName },
        defaultConfiguration: { level },
        properties: {
          tags: [
            'vibes-plug',
            ...(item.skill ? [String(item.skill)] : []),
            ...(item.source ? [String(item.source)] : [])
          ]
        }
      };
      if (remediation) {
        ruleDef.help = {
          text: remediation,
          markdown: remediation
        };
      }
      rulesMap.set(ruleId, ruleDef);
    }

    const messageText = remediation
      ? `${shortName} — ${remediation}`
      : shortName;

    const result = {
      ruleId,
      level,
      message: { text: messageText },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri },
            region: {
              startLine: lineNum
            }
          }
        }
      ]
    };

    if (item.column && Number.isInteger(item.column) && item.column > 0) {
      result.locations[0].physicalLocation.region.startColumn = item.column;
    }

    if (item.fixReplacement && typeof item.fixReplacement === 'string') {
      result.fixes = [
        {
          description: { text: item.fixDescription || `Apply safe fix for ${ruleId}` },
          artifactChanges: [
            {
              artifactLocation: { uri },
              replacements: [
                {
                  deletedRegion: {
                    startLine: lineNum,
                    ...(item.endLine && item.endLine >= lineNum ? { endLine: item.endLine } : {})
                  },
                  insertedContent: { text: item.fixReplacement }
                }
              ]
            }
          ]
        }
      ];
    }

    results.push(result);
  }

  return {
    $schema: SARIF_SCHEMA_URI,
    version: SARIF_VERSION,
    runs: [
      {
        tool: {
          driver: {
            name: toolName,
            version: toolVersion,
            informationUri,
            rules: [...rulesMap.values()]
          }
        },
        results
      }
    ]
  };
}

/**
 * Converts a `runGuard()` report (stage-level pass/fail) into normalized findings
 * suitable for `toSarifReport()` or `toGithubAnnotations()`.
 * @param {Object} report
 * @returns {Array<Object>}
 */
export function guardReportToFindings(report = {}) {
  const stages = Array.isArray(report.stages) ? report.stages : [];
  const findings = [];
  for (const stage of stages) {
    if (!stage || stage.passed) continue;
    const rawId = String(stage.id || 'guard-gate');
    const ruleId = `VIBES_GUARD_${rawId.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toUpperCase()}`;
    findings.push({
      ruleId,
      severity: 'ERROR',
      name: `Guard gate failed: ${rawId}`,
      remediation: String(stage.error || 'Run this gate locally for details.'),
      filePath: 'package.json',
      line: 1,
      source: 'sovereign-guard'
    });
  }
  return findings;
}

/**
 * Normalizes output from any standalone verifier (either an array of findings
 * or an object containing a `findings` array such as `auditRlsSql()`).
 * @param {Array<Object>|{ findings?: Array<Object> }} rawResult
 * @param {Object} [defaults]
 * @returns {Array<Object>}
 */
export function normalizeVerifierFindings(rawResult, defaults = {}) {
  const list = Array.isArray(rawResult)
    ? rawResult
    : (Array.isArray(rawResult?.findings) ? rawResult.findings : []);

  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      ruleId: item.ruleId || item.rule || item.id || defaults.ruleId || 'VIBES_VERIFIER',
      severity: item.severity || defaults.severity || 'WARN',
      name: item.name || item.title || item.message || item.rule || 'Verifier finding',
      remediation: item.remediation || (item.name && item.message ? item.message : ''),
      filePath: item.filePath || item.file || defaults.filePath || 'workspace',
      line: Number.isInteger(item.line) && item.line > 0 ? item.line : 1,
      skill: item.skill || defaults.skill,
      source: item.source || defaults.source || 'standalone-verifier'
    }));
}

/**
 * Formats findings as GitHub Actions workflow command annotations.
 * @param {Array<Object>} findings
 * @returns {string}
 */
export function toGithubAnnotations(findings = []) {
  const lines = [];
  for (const item of findings) {
    if (!item || typeof item !== 'object') continue;
    const cmd = normalizeSeverityToGithubCommand(item.severity);
    const props = [];
    const file = item.file || item.filePath;
    if (file) props.push(`file=${escapeGithubProperty(normalizeArtifactUri(file))}`);
    if (Number.isInteger(item.line) && item.line > 0) props.push(`line=${item.line}`);
    const title = item.ruleId || item.id || 'vibes-plug';
    props.push(`title=${escapeGithubProperty(title)}`);
    const message = item.remediation
      ? `${item.name || title}: ${item.remediation}`
      : (item.name || title);
    lines.push(`::${cmd} ${props.join(',')}::${escapeGithubValue(message)}`);
  }
  return lines.join('\n');
}
