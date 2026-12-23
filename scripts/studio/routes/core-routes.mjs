import fs from 'node:fs/promises';
import path from 'node:path';
import { DOMAIN_CATEGORIES } from '../../lib/domain-catalog.mjs';
import { generateStudioHtml, STUDIO_PUBLIC_DIR } from '../dashboard-html.mjs';
import { isValidSkillSlug, SECURITY_HEADERS } from '../http-utils.mjs';
import {
  PLUGIN_ROOT,
  RECIPES,
  SUBAGENTS,
  DAG_PRESETS,
  loadSkillsCatalog,
  getSkillDetails,
  getSystemStatus
} from '../catalog-data.mjs';

const SHOWCASE_MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif'
};

const ROOT_SHOWCASE_ASSETS = new Set(['/styles.css', '/app.js', '/skills-data.js', '/vibes-logo.png']);

export async function handleCoreRoutes({ req, res, pathname, port, allowedOrigin, readOnly, sendJson }) {
  if (req.method !== 'GET') return false;

  if (pathname === '/' || pathname === '/index.html') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Access-Control-Allow-Origin': allowedOrigin,
      ...SECURITY_HEADERS
    });
    res.end(generateStudioHtml(port));
    return true;
  }

  if (pathname.startsWith('/studio/')) {
    const relPath = pathname.slice('/studio/'.length);
    const studioRoot = path.resolve(STUDIO_PUBLIC_DIR);
    const filePath = path.resolve(studioRoot, relPath);
    if (!relPath || !filePath.startsWith(studioRoot + path.sep) || relPath.includes('..')) {
      res.writeHead(400, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
      res.end('Invalid studio asset path');
      return true;
    }
    const contentType = SHOWCASE_MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    try {
      const fileContent = await fs.readFile(filePath);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': allowedOrigin,
        ...SECURITY_HEADERS
      });
      res.end(fileContent);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
      res.end('Studio asset not found');
    }
    return true;
  }

  if (pathname === '/showcase') {
    res.writeHead(302, { Location: '/showcase/', ...SECURITY_HEADERS });
    res.end();
    return true;
  }

  if (pathname === '/llms.txt' || pathname === '/llms-full.txt') {
    const fileName = pathname === '/llms.txt' ? 'llms.txt' : 'llms-full.txt';
    const filePath = path.join(PLUGIN_ROOT, fileName);
    try {
      const fileContent = await fs.readFile(filePath, 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Access-Control-Allow-Origin': allowedOrigin,
        ...SECURITY_HEADERS
      });
      res.end(fileContent);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
      res.end('LLMO file not found');
    }
    return true;
  }

  if (pathname === '/showcase/' || pathname.startsWith('/showcase/') || ROOT_SHOWCASE_ASSETS.has(pathname)) {
    let relPath = pathname === '/showcase/' ? 'index.html' : pathname.replace(/^\/showcase\//, '');
    if (ROOT_SHOWCASE_ASSETS.has(pathname)) {
      relPath = pathname.slice(1);
    }
    const showcaseRoot = path.resolve(PLUGIN_ROOT, 'showcase');
    const safePath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
    const filePath = path.resolve(showcaseRoot, safePath);
    if (!filePath.startsWith(showcaseRoot + path.sep)) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Invalid showcase path');
      return true;
    }

    const contentType = SHOWCASE_MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    try {
      const fileContent = await fs.readFile(filePath);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': allowedOrigin,
        ...SECURITY_HEADERS
      });
      res.end(fileContent);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS });
      res.end('Showcase file not found');
    }
    return true;
  }

  if (pathname === '/api/skills') {
    const skills = await loadSkillsCatalog();
    sendJson(skills);
    return true;
  }

  if (pathname.startsWith('/api/skills/')) {
    const skillName = pathname.replace('/api/skills/', '').trim();
    if (!isValidSkillSlug(skillName)) {
      sendJson({ error: 'Invalid skill name format' }, 400);
      return true;
    }
    const details = await getSkillDetails(skillName);
    if (details) {
      sendJson(details);
    } else {
      sendJson({ error: 'Skill not found' }, 404);
    }
    return true;
  }

  if (pathname === '/api/subagents') {
    sendJson(SUBAGENTS);
    return true;
  }

  if (pathname === '/api/recipes') {
    sendJson(RECIPES);
    return true;
  }

  if (pathname === '/api/status') {
    const status = await getSystemStatus();
    sendJson({ ...status, readOnly });
    return true;
  }

  if (pathname === '/api/dag/presets') {
    sendJson(DAG_PRESETS);
    return true;
  }

  if (pathname === '/api/graph/skills') {
    try {
      const allSkills = await loadSkillsCatalog();
      const skillNameSet = new Set(allSkills.map(s => s.name));
      const nodes = allSkills.map(s => ({
        id: s.name,
        label: s.name,
        domain: s.domain,
        category: DOMAIN_CATEGORIES[s.domain]?.label || 'General',
        color: DOMAIN_CATEGORIES[s.domain]?.color || '#3b82f6',
        installed: s.isInstalled
      }));
      const edges = [];
      for (const s of allSkills) {
        if (Array.isArray(s.relatedSkills)) {
          for (const rel of s.relatedSkills) {
            if (skillNameSet.has(rel)) {
              edges.push({ source: s.name, target: rel });
            }
          }
        }
      }
      sendJson({
        success: true,
        totalNodes: nodes.length,
        totalEdges: edges.length,
        nodes,
        edges
      });
    } catch (err) {
      sendJson({ error: err.message }, 500);
    }
    return true;
  }

  return false;
}
