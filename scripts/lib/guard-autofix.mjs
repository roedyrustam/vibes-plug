#!/usr/bin/env node
/**
 * scripts/lib/guard-autofix.mjs
 * Conservative, deterministic auto-fixer & unified diff generator for Vibes-Plug guardrails.
 *
 * Only applies 100% semantically safe, idempotent transformations:
 * 1. Tailwind CSS v3 directives -> `@import "tailwindcss";`
 * 2. Pydantic v1 `.dict(` -> `.model_dump(` (only in `.py` files referencing `pydantic`/`BaseModel`)
 * 3. SQL tables flagged by `AST_SQL_TABLE_WITHOUT_RLS` -> appends `ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;`
 */

import path from 'node:path';

/**
 * Generates a compact unified diff between two strings (zero external dependencies).
 * @param {string} filePath
 * @param {string} before
 * @param {string} after
 * @returns {string}
 */
export function formatUnifiedDiff(filePath, before, after) {
  if (before === after) return '';
  const aLines = String(before).split(/\r?\n/);
  const bLines = String(after).split(/\r?\n/);
  const normalized = String(filePath || 'file').replace(/\\/g, '/');

  let start = 0;
  while (start < aLines.length && start < bLines.length && aLines[start] === bLines[start]) {
    start++;
  }
  let aEnd = aLines.length - 1;
  let bEnd = bLines.length - 1;
  while (aEnd >= start && bEnd >= start && aLines[aEnd] === bLines[bEnd]) {
    aEnd--;
    bEnd--;
  }

  const ctxStart = Math.max(0, start - 2);
  const aCtxEnd = Math.min(aLines.length - 1, aEnd + 2);
  const bCtxEnd = Math.min(bLines.length - 1, bEnd + 2);

  const out = [
    `--- a/${normalized}`,
    `+++ b/${normalized}`,
    `@@ -${ctxStart + 1},${Math.max(0, aCtxEnd - ctxStart + 1)} +${ctxStart + 1},${Math.max(0, bCtxEnd - ctxStart + 1)} @@`
  ];

  for (let i = ctxStart; i < start; i++) {
    out.push(` ${aLines[i]}`);
  }
  for (let i = start; i <= aEnd; i++) {
    out.push(`-${aLines[i]}`);
  }
  for (let i = start; i <= bEnd; i++) {
    out.push(`+${bLines[i]}`);
  }
  for (let i = aEnd + 1; i <= aCtxEnd; i++) {
    out.push(` ${aLines[i]}`);
  }

  return out.join('\n');
}

/**
 * Applies safe, idempotent auto-fixes to source code based on file type and guard findings.
 * @param {string} code
 * @param {string} [filePath='']
 * @param {Array<Object>} [findings=[]]
 * @returns {{ changed: boolean, code: string, appliedFixes: Array<{ ruleId: string, description: string }>, diff: string }}
 */
export function applySafeAutoFixes(code, filePath = '', findings = []) {
  const original = String(code ?? '');
  let updated = original;
  const appliedFixes = [];
  const ext = path.extname(String(filePath || '')).toLowerCase();

  // 1. Tailwind v3 directives -> Tailwind v4 `@import "tailwindcss";`
  if (ext === '.css' || /@tailwind\s+base\s*;/.test(updated)) {
    const twBlockRegex = /@tailwind\s+base\s*;\s*\r?\n\s*@tailwind\s+components\s*;\s*\r?\n\s*@tailwind\s+utilities\s*;/g;
    if (twBlockRegex.test(updated)) {
      updated = updated.replace(twBlockRegex, '@import "tailwindcss";');
      appliedFixes.push({
        ruleId: 'TAILWIND_V3_DIRECTIVES',
        description: 'Migrated @tailwind base/components/utilities directives to `@import "tailwindcss";`'
      });
    }
  }

  // 2. Pydantic v1 `.dict(...)` -> `.model_dump(...)` and `.parse_obj(...)` -> `.model_validate(...)`
  if (ext === '.py' && /\b(?:from\s+pydantic|import\s+pydantic|BaseModel)\b/.test(updated)) {
    const dictRegex = /\.dict\s*\(/g;
    if (dictRegex.test(updated)) {
      updated = updated.replace(dictRegex, '.model_dump(');
      appliedFixes.push({
        ruleId: 'PYDANTIC_V1_DICT',
        description: 'Replaced deprecated Pydantic v1 `.dict()` calls with `.model_dump()`'
      });
    }
    const parseObjRegex = /\.parse_obj\s*\(/g;
    if (parseObjRegex.test(updated)) {
      updated = updated.replace(parseObjRegex, '.model_validate(');
      appliedFixes.push({
        ruleId: 'PYDANTIC_V1_PARSE_OBJ',
        description: 'Replaced deprecated Pydantic v1 `.parse_obj()` calls with `.model_validate()`'
      });
    }
  }

  // 2b. React 19: `useFormState` -> `useActionState` (skip if `useActionState` is already referenced)
  if (['.ts', '.tsx', '.js', '.jsx'].includes(ext) && /\buseFormState\b/.test(updated) && !/\buseActionState\b/.test(updated)) {
    const nextReact = updated
      .replace(/import\s*\{([^}]*)\buseFormState\b([^}]*)\}\s*from\s*['"]react-dom['"]/g, "import {$1useActionState$2} from 'react'")
      .replace(/\buseFormState\b/g, 'useActionState');
    if (nextReact !== updated) {
      updated = nextReact;
      appliedFixes.push({
        ruleId: 'REACT19_USE_FORM_STATE',
        description: 'Renamed deprecated `useFormState` to React 19 `useActionState`'
      });
    }
  }

  // 3. Append missing ALTER TABLE ... ENABLE ROW LEVEL SECURITY; for AST_SQL_TABLE_WITHOUT_RLS
  const rlsTablesToFix = [];
  for (const f of findings) {
    if (f && f.ruleId === 'AST_SQL_TABLE_WITHOUT_RLS' && typeof f.name === 'string') {
      const m = f.name.match(/SQL Table '([^']+)'/i);
      if (m && m[1]) {
        const tbl = m[1].trim();
        const alreadyPresent = new RegExp(`ALTER\\s+TABLE\\s+(?:ONLY\\s+)?${tbl.replace(/\./g, '\\.')}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i').test(updated);
        if (!alreadyPresent && !rlsTablesToFix.includes(tbl)) {
          rlsTablesToFix.push(tbl);
        }
      }
    }
  }
  if (rlsTablesToFix.length > 0) {
    const suffix = rlsTablesToFix
      .map((tbl) => `ALTER TABLE ${tbl} ENABLE ROW LEVEL SECURITY;`)
      .join('\n');
    updated = `${updated.replace(/\s*$/, '')}\n\n${suffix}\n`;
    appliedFixes.push({
      ruleId: 'AST_SQL_TABLE_WITHOUT_RLS',
      description: `Appended ENABLE ROW LEVEL SECURITY for: ${rlsTablesToFix.join(', ')}`
    });
  }

  const changed = updated !== original;
  return {
    changed,
    code: updated,
    appliedFixes,
    diff: changed ? formatUnifiedDiff(filePath, original, updated) : ''
  };
}
