/**
 * scripts/studio/dashboard-html.mjs
 * Loads the modular static Studio Cockpit HTML shell from scripts/studio/public/index.html.
 */

import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const STUDIO_PUBLIC_DIR = path.join(__dirname, 'public');

let cachedTemplate = null;

function loadIndexTemplate() {
  if (!cachedTemplate || process.env.NODE_ENV !== 'production') {
    cachedTemplate = fsSync.readFileSync(path.join(STUDIO_PUBLIC_DIR, 'index.html'), 'utf8');
  }
  return cachedTemplate;
}

export function generateStudioHtml(currentPort = 3000) {
  const safePort = Number.isInteger(Number(currentPort)) ? Number(currentPort) : 3000;
  return loadIndexTemplate().replace(/\{\{VIBES_PORT\}\}/g, String(safePort));
}
