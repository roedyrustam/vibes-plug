/**
 * scripts/studio/dashboard-html.mjs
 * Studio Cockpit HTML/CSS/JS renderer extracted from scripts/studio-server.mjs.
 */

import { ECOSYSTEM_META } from '../lib/metadata.mjs';

export function generateStudioHtml(currentPort) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vibes-Plug Studio Cockpit | ${ECOSYSTEM_META.skillCount}-Skill Swarm Architecture</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #070b13;
      --card-bg: #0d1527;
      --card-hover: #121c33;
      --card-border: rgba(255, 255, 255, 0.08);
      --card-border-active: rgba(6, 182, 212, 0.4);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --primary: #06b6d4;
      --primary-glow: rgba(6, 182, 212, 0.2);
      --accent: #8b5cf6;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: 'JetBrains Mono', Consolas, monospace;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      line-height: 1.5;
    }

    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }
    ::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.2);
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.15);
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    /* Header */
    header {
      background: rgba(13, 21, 39, 0.85);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--card-border);
      position: sticky;
      top: 0;
      z-index: 50;
      padding: 12px 24px;
    }

    .header-inner {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: inherit;
    }

    .brand-badge {
      background: linear-gradient(135deg, #06b6d4, #8b5cf6);
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
      font-family: var(--font-mono);
      box-shadow: 0 4px 12px var(--primary-glow);
    }

    .brand-title {
      font-weight: 800;
      font-size: 1.15rem;
      letter-spacing: -0.02em;
      background: linear-gradient(180deg, #ffffff, #cbd5e1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .brand-tag {
      font-size: 0.75rem;
      color: var(--primary);
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.25);
      padding: 2px 8px;
      border-radius: 9999px;
      font-family: var(--font-mono);
      font-weight: 600;
    }

    .header-stats {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-chip {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--card-border);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-family: var(--font-mono);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .stat-chip span.num {
      color: var(--primary);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    /* Navigation Tabs */
    nav.tab-nav {
      max-width: 1400px;
      margin: 16px auto 0;
      padding: 0 24px;
      display: flex;
      gap: 8px;
      border-bottom: 1px solid var(--card-border);
      width: 100%;
      overflow-x: auto;
    }

    .tab-btn {
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--text-muted);
      font-family: var(--font-sans);
      font-size: 0.9rem;
      font-weight: 600;
      padding: 10px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .tab-btn:hover {
      color: var(--text);
    }

    .tab-btn.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
    }

    /* Main Container */
    main {
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
      padding: 24px;
      flex: 1;
    }

    /* View Sections */
    .view-pane {
      display: none;
    }
    .view-pane.active {
      display: block;
      animation: fadeIn 0.2s ease-in;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Filter Bar */
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
    }

    .search-input-wrapper {
      position: relative;
      flex: 1;
      max-width: 420px;
    }

    .search-input {
      width: 100%;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 0.9rem;
      padding: 10px 16px 10px 38px;
      border-radius: 8px;
      outline: none;
      transition: all 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-glow);
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .category-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .pill-btn {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      color: var(--text-muted);
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }

    .pill-btn:hover {
      background: var(--card-hover);
      color: var(--text);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .pill-btn.active {
      background: rgba(6, 182, 212, 0.15);
      color: var(--primary);
      border-color: var(--primary);
      font-weight: 600;
    }

    /* Skills Grid */
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }

    .skill-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      transition: all 0.2s ease;
      cursor: pointer;
      position: relative;
    }

    .skill-card:hover {
      background: var(--card-hover);
      border-color: var(--card-border-active);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }

    .skill-card.selected {
      border-color: var(--primary);
      background: rgba(6, 182, 212, 0.08);
      box-shadow: 0 0 0 1px var(--primary);
    }

    .skill-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .skill-title-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .skill-select-box {
      width: 16px;
      height: 16px;
      accent-color: var(--primary);
      cursor: pointer;
    }

    .skill-title {
      font-family: var(--font-mono);
      font-weight: 600;
      font-size: 0.95rem;
      color: #fff;
    }

    .skill-badge {
      font-size: 0.7rem;
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 600;
      border: 1px solid transparent;
      white-space: nowrap;
    }

    .skill-desc {
      font-size: 0.84rem;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      line-height: 1.45;
    }

    .skill-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 0.78rem;
    }

    .installed-status {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .status-dot.installed { background-color: var(--success); box-shadow: 0 0 8px var(--success); }
    .status-dot.available { background-color: rgba(255, 255, 255, 0.2); }

    .btn-action {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--card-border);
      color: var(--text);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.78rem;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.15s ease;
    }
    .btn-action:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.3);
    }

    /* Subagents Topology Section */
    .subagent-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
    }

    @keyframes studioSwarmFlow {
      to { stroke-dashoffset: -28; }
    }
    @keyframes studioPulseRing {
      0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.35); }
      50% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
    }
    .subagent-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
    }
    .subagent-card.agent-active {
      border-color: #10b981;
      animation: studioPulseRing 1.4s ease-in-out infinite;
    }
    .subagent-card.agent-done {
      border-color: #06b6d4;
    }
    .subagent-live-badge {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      color: var(--text-muted);
      background: rgba(15, 23, 42, 0.6);
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.04em;
    }
    .subagent-live-badge.is-active {
      color: #10b981;
      border-color: rgba(16, 185, 129, 0.6);
      background: rgba(16, 185, 129, 0.12);
    }
    .subagent-live-badge.is-done {
      color: #22d3ee;
      border-color: rgba(6, 182, 212, 0.55);
      background: rgba(6, 182, 212, 0.12);
    }
    .swarm-topo-stage {
      background: rgba(9, 13, 24, 0.86);
      border: 1px solid rgba(6, 182, 212, 0.28);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .swarm-topo-stage-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
    }
    .swarm-topo-edge {
      stroke: rgba(148, 163, 184, 0.35);
      stroke-width: 2;
      fill: none;
      transition: stroke 0.25s ease;
    }
    .swarm-topo-edge.active {
      stroke: #10b981;
      stroke-width: 2.6;
      stroke-dasharray: 8 6;
      animation: studioSwarmFlow 0.7s linear infinite;
    }
    .swarm-topo-edge.done {
      stroke: #06b6d4;
      stroke-width: 2.2;
      stroke-dasharray: none;
    }
    .swarm-topo-node {
      fill: #0f172a;
      stroke: rgba(148, 163, 184, 0.35);
      stroke-width: 1.5;
      transition: stroke 0.25s ease, fill 0.25s ease;
    }
    .swarm-topo-node.active {
      fill: rgba(16, 185, 129, 0.16);
      stroke: #10b981;
      stroke-width: 2;
    }
    .swarm-topo-node.done {
      fill: rgba(6, 182, 212, 0.14);
      stroke: #06b6d4;
      stroke-width: 1.8;
    }

    .subagent-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .subagent-name {
      font-weight: 700;
      font-size: 1.05rem;
      color: #fff;
    }

    .subagent-topology {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--accent);
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.3);
      padding: 2px 8px;
      border-radius: 4px;
    }

    .subagent-role {
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .subagent-skills-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .subagent-skills-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .subagent-skill-tag {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--card-border);
      font-family: var(--font-mono);
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 4px;
      color: #cbd5e1;
    }

    /* Superintelligence Engines (P1-P5) */
    .engine-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }

    .engine-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .engine-tier {
      font-family: var(--font-mono);
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--primary);
    }

    .engine-title {
      font-weight: 700;
      font-size: 1.05rem;
      color: #fff;
    }

    .engine-desc {
      font-size: 0.85rem;
      color: var(--text-muted);
      line-height: 1.45;
    }

    .engine-status-badge {
      font-size: 0.75rem;
      font-family: var(--font-mono);
      padding: 4px 10px;
      border-radius: 6px;
      width: fit-content;
      font-weight: 600;
      margin-top: auto;
    }

    /* Curated Recipes */
    .recipe-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 20px;
    }

    .recipe-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
    }

    .recipe-title {
      font-weight: 700;
      font-size: 1.1rem;
      color: #fff;
    }

    .recipe-desc {
      font-size: 0.88rem;
      color: var(--text-muted);
      line-height: 1.45;
    }

    /* Floating Recipe Builder Drawer */
    .recipe-drawer {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #0d1527;
      border: 1px solid var(--primary);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.65), 0 0 20px var(--primary-glow);
      border-radius: 14px;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      z-index: 100;
      animation: slideUp 0.25s ease-out;
      max-width: 90vw;
    }

    @keyframes slideUp {
      from { transform: translate(-50%, 40px); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }

    .drawer-count {
      font-family: var(--font-mono);
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--primary);
      white-space: nowrap;
    }

    .drawer-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn {
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.15s ease;
      white-space: nowrap;
      font-family: var(--font-sans);
    }

    .btn-primary {
      background: var(--primary);
      color: #070b13;
    }
    .btn-primary:hover {
      background: #22d3ee;
      box-shadow: 0 0 12px var(--primary-glow);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--card-border);
      color: var(--text);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(255, 255, 255, 0.3);
    }

    .btn-ghost {
      background: transparent;
      color: var(--text-muted);
    }
    .btn-ghost:hover {
      color: var(--danger);
    }

    /* General Layout Panels */
    .panel-box {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .panel-box h3 {
      font-size: 1.05rem;
      font-weight: 700;
      color: #fff;
    }

    .grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    @media (max-width: 900px) {
      .grid-2col { grid-template-columns: 1fr; }
    }

    /* Visual Topological DAG Canvas */
    .dag-node {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 14px 18px;
      min-width: 170px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.4);
      transition: all 0.25s ease;
      cursor: pointer;
      position: relative;
    }
    .dag-node:hover {
      border-color: var(--primary);
      transform: translateY(-3px);
      box-shadow: 0 8px 24px var(--primary-glow);
    }
    .dag-node.active-step {
      border-color: #10b981;
      box-shadow: 0 0 20px rgba(16, 185, 129, 0.5);
    }
    .dag-node.done-step {
      border-color: #06b6d4;
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.25);
    }
    .dag-edge-path {
      transition: stroke 0.25s ease, stroke-width 0.25s ease;
    }
    .dag-edge-path.edge-active {
      stroke: #10b981 !important;
      stroke-width: 3;
      stroke-dasharray: 8 6;
      animation: studioSwarmFlow 0.65s linear infinite;
    }
    .dag-edge-path.edge-done {
      stroke: #06b6d4 !important;
      stroke-dasharray: none;
    }
    .dag-node-header {
      font-size: 0.82rem;
      font-weight: 700;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .dag-node-skill {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--primary);
    }
    .dag-node-budget {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      background: rgba(255,255,255,0.06);
      padding: 2px 6px;
      border-radius: 4px;
      color: #cbd5e1;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group label {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .select-input, .text-input, .textarea-input {
      width: 100%;
      background: #090e1a;
      border: 1px solid var(--card-border);
      color: var(--text);
      font-family: var(--font-mono);
      font-size: 0.85rem;
      padding: 10px 14px;
      border-radius: 8px;
      outline: none;
    }

    .select-input:focus, .text-input:focus, .textarea-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px var(--primary-glow);
    }

    .textarea-input {
      min-height: 120px;
      resize: vertical;
      line-height: 1.4;
    }

    .result-terminal {
      background: #05080e;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 14px;
      font-family: var(--font-mono);
      font-size: 0.82rem;
      color: #cbd5e1;
      min-height: 200px;
      max-height: 480px;
      overflow-y: auto;
      white-space: pre-wrap;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(6px);
      z-index: 150;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal-backdrop.open {
      display: flex;
      animation: modalFade 0.2s ease-out;
    }

    @keyframes modalFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-content {
      background: #0d1527;
      border: 1px solid var(--card-border);
      border-radius: 14px;
      width: 100%;
      max-width: 840px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7);
      overflow: hidden;
    }

    .modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--card-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(255, 255, 255, 0.02);
    }

    .modal-header h2 {
      font-size: 1.25rem;
      font-family: var(--font-mono);
      font-weight: 700;
      color: #fff;
    }

    .close-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .close-btn:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.1);
    }

    .modal-body {
      padding: 24px;
      overflow-y: auto;
      font-size: 0.9rem;
      line-height: 1.6;
      color: #cbd5e1;
    }

    .modal-body pre {
      background: rgba(0, 0, 0, 0.4);
      padding: 16px;
      border-radius: 8px;
      overflow-x: auto;
      font-family: var(--font-mono);
      font-size: 0.85rem;
      margin: 16px 0;
      border: 1px solid rgba(255, 255, 255, 0.08);
      white-space: pre-wrap;
    }

    .modal-footer {
      padding: 16px 24px;
      border-top: 1px solid var(--card-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(255, 255, 255, 0.02);
    }

    /* Toast Notification */
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #1e293b;
      border: 1px solid var(--primary);
      color: #fff;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 0.88rem;
      font-weight: 500;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      z-index: 200;
      display: none;
      align-items: center;
      gap: 10px;
      animation: slideIn 0.25s ease-out;
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    footer {
      border-top: 1px solid var(--card-border);
      padding: 20px 24px;
      text-align: center;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: auto;
    }
  </style>
</head>
<body>

  <!-- Sticky Header -->
  <header>
    <div class="header-inner">
      <div class="brand">
        <img src="/vibes-logo.png" alt="VibesPlug 3D Logo" style="width: 38px; height: 38px; border-radius: 9px; border: 1px solid rgba(6, 182, 212, 0.35); box-shadow: 0 2px 10px rgba(0,0,0,0.5);" />
        <div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div class="brand-title">VibesPlug Pro Studio</div>
            <div class="brand-tag">v${ECOSYSTEM_META.version}</div>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted);">Autonomous ${ECOSYSTEM_META.skillCount}-Agent Swarm Operating System</div>
        </div>
      </div>

      <div class="header-stats">
        <div class="stat-chip">
          <span>Skills:</span>
          <span class="num" id="stat-total-skills">${ECOSYSTEM_META.skillCount}</span>
        </div>
        <div class="stat-chip">
          <span>Installed:</span>
          <span class="num" id="stat-installed-skills">0</span>
        </div>
        <div class="stat-chip">
          <span>MCP Transport:</span>
          <span class="num" style="color: var(--success);">SSE ACTIVE</span>
        </div>
        <div class="stat-chip">
          <span>KV-Cache:</span>
          <span class="num" id="stat-cache-status">LOCKED (P1)</span>
        </div>
        <div class="stat-chip">
          <span>FinOps Saved:</span>
          <span class="num" id="stat-finops-saved" style="color: #4ade80;">$0.000</span>
        </div>
        <a href="/showcase" target="_blank" rel="noopener noreferrer" class="stat-chip" style="text-decoration: none; color: #38bdf8; border-color: rgba(56, 189, 248, 0.4); background: rgba(56, 189, 248, 0.08); font-weight: 600;">
          🌐 Web Showcase
        </a>
      </div>
    </div>
  </header>

  <!-- Tab Navigation -->
  <nav class="tab-nav">
    <button type="button" class="tab-btn active" data-tab="tab-arsenal">${ECOSYSTEM_META.skillCount}-Skill Arsenal</button>
    <button type="button" class="tab-btn" data-tab="tab-detector">🔍 Stack Detector</button>
    <button type="button" class="tab-btn" data-tab="tab-subagents">Swarm &amp; Agent Studio</button>
    <button type="button" class="tab-btn" data-tab="tab-dag">Visual DAG Canvas</button>
    <button type="button" class="tab-btn" data-tab="tab-engines">Superintelligence (P1–P6)</button>
    <button type="button" class="tab-btn" data-tab="tab-recipes">Curated Recipes</button>
    <button type="button" class="tab-btn" data-tab="tab-mcp">Remote MCP (SSE)</button>
    <button type="button" class="tab-btn" data-tab="tab-memory">Memory &amp; Checkpoints</button>
    <button type="button" class="tab-btn" data-tab="tab-bridge">Cross-IDE Bridge</button>
    <button type="button" class="tab-btn" data-tab="tab-graphrag">Hybrid GraphRAG</button>
    <button type="button" class="tab-btn" data-tab="tab-synthesizer">Skill Synthesizer &amp; Gate</button>
    <button type="button" class="tab-btn" data-tab="tab-swarm-bus">Live Swarm Stream</button>
  </nav>

  <!-- Main Content -->
  <main>
    <!-- View 1: Skill Arsenal -->
    <div id="tab-arsenal" class="view-pane active">
      <div class="filter-bar">
        <div class="search-input-wrapper">
          <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="skill-search" class="search-input" placeholder="Search ${ECOSYSTEM_META.skillCount} skills (press '/' to focus)...">
        </div>
        <div class="category-pills">
          <button type="button" class="pill-btn active" data-category="all">All Domains (${ECOSYSTEM_META.skillCount})</button>
          <button type="button" class="pill-btn" data-category="frontend">Frontend &amp; UI</button>
          <button type="button" class="pill-btn" data-category="backend">Backend &amp; API</button>
          <button type="button" class="pill-btn" data-category="ai">Frontier AI &amp; MCP</button>
          <button type="button" class="pill-btn" data-category="saas">SaaS &amp; FinTech</button>
          <button type="button" class="pill-btn" data-category="security">Testing &amp; Security</button>
          <button type="button" class="pill-btn" data-category="data">Data &amp; DevOps</button>
        </div>
      </div>

      <div id="skills-container" class="skills-grid">
        <!-- Rendered by JavaScript -->
      </div>
    </div>

    <!-- View 2: Swarm & Agent Studio -->
    <div id="tab-subagents" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <!-- Swarm Planner & Topology Simulator -->
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <h3>Autonomous Swarm Planner &amp; Topology Simulator</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Enter a task to dynamically synthesize topology (Fan-Out/Fan-In, Pipeline Saga, or Critic-Validator) and map domain workers.
              </p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-secondary" onclick="setSwarmPreset('saas')">SaaS &amp; Billing</button>
              <button type="button" class="btn btn-secondary" onclick="setSwarmPreset('api')">Contract API</button>
              <button type="button" class="btn btn-secondary" onclick="setSwarmPreset('audit')">Security Audit</button>
            </div>
          </div>

          <div class="grid-2col" style="margin-top: 12px; margin-bottom: 12px;">
            <div class="form-group" style="margin-bottom: 0;">
              <label for="swarm-task-input">Task Specification</label>
              <input type="text" id="swarm-task-input" class="text-input" placeholder="e.g. Build multi-tenant SaaS with DOKU QRIS billing, Next.js 16 UI, and PostgreSQL RLS" />
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label for="swarm-reasoning-select">Thinking Budget Profile (Reasoning Depth)</label>
              <select id="swarm-reasoning-select" class="text-input" style="background: rgba(15,23,42,0.7); color: #fff;">
                <option value="auto">Auto-Detect (Adaptive Complexity Cascade)</option>
                <option value="speed">Speed (Flash-Lite / Haiku — 1K tokens)</option>
                <option value="balanced" selected>Balanced (Flash / Sonnet — 8K tokens)</option>
                <option value="deep">Deep Thinking (Pro / Opus / o3 — 32K tokens)</option>
                <option value="exhaustive">Exhaustive Invariant Prover (Pro Ext / o3 High — 64K tokens)</option>
              </select>
            </div>
          </div>

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <button type="button" id="btn-plan-swarm" class="btn btn-primary" onclick="runSwarmPlan()">Plan Swarm Topology</button>
            <button type="button" id="btn-exec-swarm" class="btn btn-secondary" onclick="runSwarmExecute()">Simulate Execution</button>
            <button type="button" id="btn-dispatch-swarm" class="btn btn-secondary" onclick="runSwarmDispatch()">Dispatch Live Workers</button>
          </div>

          <div id="swarm-live-stage" class="swarm-topo-stage" style="display: none;"></div>
          <div id="swarm-plan-output" class="result-terminal">// Enter a task and click 'Plan Swarm Topology' to inspect execution topology...</div>
        </div>

        <!-- Visual Subagent Creator -->
        <div class="panel-box">
          <h3>Visual Custom Specialist Agent Builder</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted);">
            Scaffold customized specialist subagents bound to skills, formatted universally for Antigravity, Claude Code, and Cursor.
          </p>

          <div class="grid-2col">
            <div class="form-group">
              <label for="agent-name-input">Agent Name (kebab-case)</label>
              <input type="text" id="agent-name-input" class="text-input" placeholder="e.g. fintech-auditor" />
            </div>
            <div class="form-group">
              <label for="agent-platform-select">Target Platform</label>
              <select id="agent-platform-select" class="select-input">
                <option value="all">Universal (Antigravity, Claude Code, Cursor)</option>
                <option value="antigravity">Antigravity (.agents/agents/)</option>
                <option value="claude">Claude Code (.claude/agents/)</option>
                <option value="cursor">Cursor IDE (.cursor/rules/)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="agent-desc-input">Agent Role &amp; Mission Description</label>
            <input type="text" id="agent-desc-input" class="text-input" placeholder="e.g. Specialist for payment gateways, SNAP BI idempotency, and audit compliance" />
          </div>

          <div class="form-group">
            <label>Select Active Skills (click cards or type comma-separated)</label>
            <input type="text" id="agent-skills-input" class="text-input" placeholder="senior-frontend, doku-payment-gateway, anti-slop" />
          </div>

          <div>
            <button type="button" class="btn btn-primary" onclick="createCustomAgentFromUi()">Scaffold Custom Subagent</button>
          </div>
        </div>

        <!-- Native Subagents Cards -->
        <div>
          <h3 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 16px;">Core Native Subagent Registry (Swarm Topologies)</h3>
          <div id="subagents-container" class="subagent-grid">
            <!-- Rendered by JavaScript -->
          </div>
        </div>
      </div>
    </div>

    <!-- View: Visual DAG Canvas -->
    <div id="tab-dag" class="view-pane">
      <div class="panel-box">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
          <div>
            <h3>Visual Topological DAG Swarm Canvas</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
              Interactive directed acyclic graph editor. Design and simulate multi-agent pipelines with dynamic thinking budgets.
            </p>
          </div>
          <div style="display: flex; gap: 10px;">
            <select id="dag-preset-select" class="form-input" style="width: auto; padding: 6px 14px;" onchange="loadDagPreset(this.value)">
              <option value="zero-to-prod">8-Phase Zero-to-Prod Saga</option>
              <option value="critic-validator">Critic-Validator Gate</option>
              <option value="agentic-commerce">Agentic M2M &amp; FinTech Settlement</option>
            </select>
            <button type="button" class="btn btn-primary" onclick="simulateDagExecution()">▶ Run DAG Simulation</button>
          </div>
        </div>

        <div id="dag-canvas-container" style="background: rgba(0,0,0,0.3); border: 1px solid var(--card-border); border-radius: 12px; min-height: 400px; position: relative; overflow-x: auto; padding: 24px;">
          <svg id="dag-svg" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1;"></svg>
          <div id="dag-nodes-container" style="display: flex; align-items: center; justify-content: space-around; min-height: 350px; position: relative; z-index: 2; gap: 24px; flex-wrap: wrap;"></div>
        </div>

        <div id="dag-trace-box" style="margin-top: 20px; display: none;">
          <h4 style="font-size: 0.9rem; margin-bottom: 8px; color: var(--primary);">Execution Trace &amp; Topological Sequence:</h4>
          <pre id="dag-trace-output" style="background: rgba(0,0,0,0.5); padding: 14px; border-radius: 8px; font-family: var(--font-mono); font-size: 0.82rem; color: #a5f3fc; border: 1px solid var(--card-border); max-height: 200px; overflow-y: auto;"></pre>
        </div>
      </div>
    </div>

    <!-- View 3: Superintelligence (P1-P5) -->
    <div id="tab-engines" class="view-pane">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 1.2rem; font-weight: 700; color: #fff;">Sovereign Superintelligence Engines (P1–P6)</h2>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 4px;">
          Sub-millisecond static verification, deterministic caching, AST symbol inspection, and theorem-proving engines.
        </p>
      </div>
      <div class="engine-grid">
        <div class="engine-card">
          <div class="engine-tier">P1 ENGINE</div>
          <div class="engine-title">KV-Cache Prefix Optimizer</div>
          <p class="engine-desc">
            Locks deterministic >1024 token prompt prefix for Gemini 4 Pro, Claude 5.1, and GPT-5 to slash billing by 75-90% and achieve 10x TTFT.
          </p>
          <div class="engine-status-badge" style="background: rgba(16, 185, 129, 0.15); color: var(--success); border: 1px solid var(--success);">
            ACTIVE (1468 Tokens)
          </div>
        </div>

        <div class="engine-card">
          <div class="engine-tier">P2 ENGINE</div>
          <div class="engine-title">In-Memory SQL Sandbox</div>
          <p class="engine-desc">
            Simulates PostgreSQL DDL, validates schema migrations in-memory, detects destructive drops, and enforces Row-Level Security (RLS).
          </p>
          <div class="engine-status-badge" style="background: rgba(6, 182, 212, 0.15); color: var(--primary); border: 1px solid var(--primary);">
            READY (vibes db:eval)
          </div>
        </div>

        <div class="engine-card">
          <div class="engine-tier">P3 ENGINE</div>
          <div class="engine-title">Living AST Codebase Graph</div>
          <p class="engine-desc">
            Parses TypeScript, Python, and Go symbols surgically. Extracts function bodies and calculates dependency blast-radius without context dumping.
          </p>
          <div class="engine-status-badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; border: 1px solid #3b82f6);">
            READY (vibes ast)
          </div>
        </div>

        <div class="engine-card">
          <div class="engine-tier">P4 ENGINE</div>
          <div class="engine-title">Process Reward Arbiter (PRM)</div>
          <p class="engine-desc">
            Multi-draft speculative consensus engine. Scores competing AI code generations across Type Safety, Anti-Slop, and Resilience.
          </p>
          <div class="engine-status-badge" style="background: rgba(168, 85, 247, 0.15); color: var(--accent); border: 1px solid var(--accent);">
            READY (vibes arbitrate)
          </div>
        </div>

        <div class="engine-card">
          <div class="engine-tier">P5 ENGINE</div>
          <div class="engine-title">Neuro-Symbolic Invariant SMT</div>
          <p class="engine-desc">
            Mathematically proves state machine transitions, reachability, and deadlock freedom, generating formal SMT-LIB 2.0 specs for Z3.
          </p>
          <div class="engine-status-badge" style="background: rgba(239, 68, 68, 0.15); color: var(--danger); border: 1px solid var(--danger);">
            READY (vibes verify)
          </div>
        </div>

        <div class="engine-card">
          <div class="engine-tier">P6 ENGINE</div>
          <div class="engine-title">Ephemeral WASM/VM Sandbox</div>
          <p class="engine-desc">
            Ultra-low latency (&lt;2ms) isolated micro-sandbox for evaluating AI-generated code with wall-clock timeout kill and zero host access.
          </p>
          <div class="engine-status-badge" style="background: rgba(16, 185, 129, 0.15); color: var(--success); border: 1px solid var(--success);">
            READY (vibes sandbox)
          </div>
        </div>
      </div>

      <!-- Interactive Ephemeral Sandbox Playground -->
      <div class="panel-box" style="margin-top: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <div>
            <h3 style="font-size: 1.1rem; color: #fff; font-weight: 700;">Ephemeral Micro-Sandbox Playground (P6)</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
              Dry-run arbitrary untrusted JavaScript/TypeScript logic in an isolated micro-sandbox with sub-millisecond execution.
            </p>
          </div>
          <button type="button" id="btn-eval-sandbox" class="btn btn-primary" onclick="evalSandboxFromUi()">▶ Run in Sandbox</button>
        </div>

        <div class="grid-2col">
          <div class="form-group" style="margin-bottom: 0;">
            <label for="sandbox-code-input">Sandbox Code (JavaScript)</label>
            <textarea id="sandbox-code-input" class="textarea-input" style="height: 120px; font-family: var(--font-mono); font-size: 0.82rem;">const nums = [1, 2, 3, 4, 5];
nums.map(n => n * 2).filter(n => n > 4);</textarea>
          </div>
          <div class="form-group" style="margin-bottom: 0;">
            <label>Sandbox Output &amp; Diagnostics</label>
            <div id="sandbox-output-terminal" class="result-terminal" style="height: 120px; min-height: 120px; padding: 12px; font-size: 0.8rem;">// Click 'Run in Sandbox' to execute logic in isolated micro-sandbox...</div>
          </div>
        </div>
      </div>

      <!-- Token Economics & KV-Cache Monitor -->
      <div class="panel-box" style="margin-top: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <div>
            <h3 style="font-size: 1.1rem; color: #fff; font-weight: 700;">Prompt Cache Hit Rate &amp; Local FinOps Telemetry</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
              Empirical cost savings and TTFT acceleration across Gemini, Claude, and OpenAI via deterministic prefix pinning.
            </p>
          </div>
          <button type="button" id="btn-recompile-cache" class="btn btn-secondary" onclick="recompileCacheFromUi()">Recompile Prefix</button>
        </div>

        <div class="grid-2col">
          <div style="background: rgba(15,23,42,0.6); padding: 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);">
            <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">Active Prefix Status</div>
            <div id="cache-stats-text" style="font-family: var(--font-mono); font-size: 0.88rem; color: #38bdf8; line-height: 1.6;">
              Prefix Size: ~1,468 tokens (5,576 bytes)<br>
              TTFT Speedup: 10x (&lt;100ms first token)<br>
              Status: Locked (.cache-prefix.json)
            </div>
          </div>
          <div style="background: rgba(15,23,42,0.6); padding: 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted);">Realized Session FinOps</span>
              <div style="display: flex; gap: 6px;">
                <a href="/api/finops/export?format=markdown" download="FINOPS_REPORT.md" class="btn-action" style="text-decoration: none; display: inline-flex; align-items: center;">📥 Export MD</a>
                <a href="/api/finops/export?format=csv" download="finops_report.csv" class="btn-action" style="text-decoration: none; display: inline-flex; align-items: center;">📥 Export CSV</a>
                <button type="button" class="btn-action" onclick="resetFinOpsFromUi()">Reset</button>
              </div>
            </div>
            <div id="finops-realized-text" style="font-family: var(--font-mono); font-size: 0.88rem; color: #4ade80; line-height: 1.6;">
              Realized Savings: $0.000 USD<br>
              Cached Tokens: 0 / 0 (0.0% hit ratio)<br>
              Total Turns Tracked: 0
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- View 4: Curated Recipes -->
    <div id="tab-recipes" class="view-pane">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 1.2rem; font-weight: 700; color: #fff;">Curated Skill Bundles &amp; Recipes</h2>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 4px;">
          Pre-assembled production bundles designed to instantly equip AI agents for specialized domains.
        </p>
      </div>
      <div id="recipes-container" class="recipe-grid">
        <!-- Rendered by JavaScript -->
      </div>
    </div>

    <!-- View 5: Remote MCP Console -->
    <div id="tab-mcp" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div style="background: linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(139, 92, 246, 0.1)); border: 1px solid var(--card-border-active); border-radius: 12px; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
          <div>
            <h2 style="font-size: 1.15rem; font-weight: 700; color: #fff;">Remote Model Context Protocol (MCP v1.x)</h2>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
              Server-Sent Events (SSE) stream active. Connect Claude Desktop, Cursor, Windsurf, or Zed to access the ${ECOSYSTEM_META.skillCount} skills and P1–P8 engines.
            </p>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
            <div style="font-family: var(--font-mono); font-size: 0.9rem; background: rgba(0, 0, 0, 0.5); border: 1px solid rgba(255, 255, 255, 0.12); padding: 8px 14px; border-radius: 8px; color: var(--primary); display: flex; align-items: center; gap: 12px;">
              <span>http://localhost:${currentPort}/sse</span>
              <button type="button" class="btn-action" onclick="copyMcpUrl()">Copy URL</button>
            </div>
            <div style="display: flex; gap: 6px;">
              <button type="button" class="btn-action" onclick="autoConfigureMcpFromUi('claude')">⚡ Auto-Config Claude</button>
              <button type="button" class="btn-action" onclick="autoConfigureMcpFromUi('cursor')">⚡ Auto-Config Cursor</button>
              <button type="button" class="btn-action" onclick="autoConfigureMcpFromUi('all')">⚡ Config All</button>
            </div>
          </div>
        </div>

        <div class="grid-2col">
          <div class="panel-box">
            <h3>Interactive MCP Tool Runner</h3>
            <div class="form-group">
              <label for="mcp-tool-select">Select MCP Tool</label>
              <select id="mcp-tool-select" class="select-input" onchange="onMcpToolChange()">
                <option value="vibes_list_skills">vibes_list_skills (Discover ${ECOSYSTEM_META.skillCount} skills)</option>
                <option value="vibes_get_skill">vibes_get_skill (Inspect skill markdown)</option>
                <option value="vibes_ast_query">vibes_ast_query (P3 AST symbol query)</option>
                <option value="vibes_eval_sql">vibes_eval_sql (P2 In-memory SQL simulator)</option>
                <option value="vibes_arbitrate_code">vibes_arbitrate_code (P4 PRM draft arbiter)</option>
                <option value="vibes_verify_invariants">vibes_verify_invariants (P5 Invariant prover)</option>
                <option value="vibes_compile_cache">vibes_compile_cache (P1 Cache prefix compiler)</option>
                <option value="vibes_memory">vibes_memory (Episodic project memory)</option>
                <option value="vibes_swarm">vibes_swarm (Autonomous multi-agent swarm)</option>
                <option value="vibes_batch">vibes_batch (Parallel multi-tool execution)</option>
                <option value="vibes_critic_validate">vibes_critic_validate (Critic-in-the-Loop Quality Gate)</option>
                <option value="vibes_visual_audit">vibes_visual_audit (Pillar 7 UI visual critic)</option>
                <option value="vibes_eval_sandbox">vibes_eval_sandbox (Ephemeral WASM/VM sandbox)</option>
                <option value="vibes_swarm_dispatch">vibes_swarm_dispatch (Headless concurrent swarm)</option>
                <option value="vibes_finops_report">vibes_finops_report (Local FinOps token tracker)</option>
                <option value="vibes_graph_query">vibes_graph_query (Codebase AST symbol graph)</option>
                <option value="vibes_pr_review">vibes_pr_review (Autonomous PR review bot)</option>
                <option value="vibes_self_heal">vibes_self_heal (Autonomous self-healing test runner)</option>
                <option value="vibes_registry_search">vibes_registry_search (Search skill registry hub)</option>
                <option value="vibes_registry_install">vibes_registry_install (Install modular skill from registry)</option>
                <option value="vibes_bridge_status">vibes_bridge_status (Universal Cross-IDE Bridge status)</option>
                <option value="vibes_bridge_sync">vibes_bridge_sync (Synchronize Cross-IDE Bridge)</option>
                <option value="vibes_verify_gate">vibes_verify_gate (In-memory Pre-Disk Verification Gate)</option>
                <option value="vibes_swarm_bus">vibes_swarm_bus (Query or broadcast Swarm Event Bus)</option>
                <option value="vibes_graph_search">vibes_graph_search (Local Hybrid GraphRAG BM25+Vector)</option>
                <option value="vibes_package_extension">vibes_package_extension (Package companion VSIX archive)</option>
                <option value="vibes_learn_skill">vibes_learn_skill (Autonomous skill synthesis engine)</option>
              </select>
            </div>

            <div class="form-group">
              <label for="mcp-payload-input">Tool Arguments (JSON)</label>
              <textarea id="mcp-payload-input" class="textarea-input">{}</textarea>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span id="mcp-elapsed" style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); font-variant-numeric: tabular-nums;">
                Latency: 0ms
              </span>
              <button type="button" id="mcp-exec-btn" class="btn btn-primary" onclick="executeMcpTool()">
                Execute Tool
              </button>
            </div>
          </div>

          <div class="panel-box">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <h3>Tool Execution Output</h3>
              <button type="button" class="btn-action" onclick="copyMcpOutput()">Copy JSON</button>
            </div>
            <div id="mcp-output-terminal" class="result-terminal">// Select a tool and click 'Execute Tool' to inspect live response...</div>

            <div style="border-top: 1px solid var(--card-border); padding-top: 14px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
                <span style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--text-muted);">IDE MCP Config (Claude Desktop / Cursor)</span>
                <button type="button" class="btn-action" onclick="copyIdeConfig()">Copy Config</button>
              </div>
              <pre style="background: rgba(0,0,0,0.5); padding: 10px; border-radius: 6px; font-family: var(--font-mono); font-size: 0.75rem; color: #94a3b8; overflow-x: auto;">{
  "mcpServers": {
    "vibes-plug": {
      "url": "http://localhost:${currentPort}/sse"
    }
  }
}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- View 6: Memory & Checkpoints -->
    <div id="tab-memory" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <h3>Episodic Project Memory &amp; Checkpoint Manager</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Zero Context Amnesia: Record architectural decisions and compile ultra-compact handoff checkpoints (&lt;150t) into CHECKPOINT.md.
              </p>
            </div>
            <button type="button" class="btn btn-primary" onclick="generateCheckpointFromUi()">Generate Compact Checkpoint</button>
          </div>

          <!-- Add Decision Inline -->
          <div class="grid-2col" style="margin-top: 8px;">
            <div class="form-group">
              <label for="mem-text-input">Architectural Decision</label>
              <input type="text" id="mem-text-input" class="text-input" placeholder="e.g. Use Drizzle ORM instead of Prisma for sub-millisecond edge cold-starts" />
            </div>
            <div class="form-group">
              <label for="mem-cat-select">Category</label>
              <select id="mem-cat-select" class="select-input">
                <option value="Architecture">Architecture</option>
                <option value="Database">Database &amp; Schema</option>
                <option value="Security">Security &amp; Auth</option>
                <option value="FinTech">FinTech &amp; Billing</option>
                <option value="Frontend">Frontend &amp; UI</option>
              </select>
            </div>
          </div>

          <div>
            <button type="button" class="btn btn-secondary" onclick="recordDecisionFromUi()">Record Architectural Decision</button>
          </div>
        </div>

        <!-- Decisions Log -->
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <h3>Recorded Project Decisions</h3>
            <span id="mem-count-badge" class="stat-chip">0 decisions logged</span>
          </div>

          <div id="memory-log-container" class="result-terminal" style="min-height: 240px;">
            // Loading project memory graph...
          </div>
        </div>
      </div>
    </div>

    <!-- View: Cross-IDE Bridge -->
    <div id="tab-bridge" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <div>
              <h3>Universal Cross-IDE State Bridge</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Synchronize ${ECOSYSTEM_META.skillCount} skills, core rules, and memory across Antigravity, Claude Code, Cursor IDE, and OpenAI Codex.
              </p>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <select id="bridge-target-select" class="select-input" style="width: auto; padding: 6px 12px;">
                <option value="all">Target: All Platforms</option>
                <option value="antigravity">Antigravity (.agents/)</option>
                <option value="claude">Claude Code (.claude/)</option>
                <option value="cursor">Cursor IDE (.cursor/)</option>
                <option value="codex">OpenAI Codex (.codex/)</option>
              </select>
              <button type="button" id="btn-sync-bridge" class="btn btn-primary" onclick="syncBridgeFromUi()">⚡ Sync Universal Bridge</button>
              <button type="button" class="btn btn-secondary" onclick="downloadBridgeBundle()">📦 Download Context Bundle</button>
            </div>
          </div>

          <div id="bridge-platform-cards" class="grid-2col" style="margin-top: 20px;">
            <!-- Rendered dynamically by loadBridgeView() -->
          </div>
        </div>

        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <h4 style="font-size: 0.95rem; font-weight: 600; color: #fff;">Bridge Diagnostic Output</h4>
            <button type="button" class="btn-action" onclick="loadBridgeView()">Refresh Status</button>
          </div>
          <pre id="bridge-terminal" class="result-terminal">// Click 'Sync Universal Bridge' or 'Refresh Status' to inspect platform parity...</pre>
        </div>
      </div>
    </div>

    <!-- View: Hybrid GraphRAG Search -->
    <div id="tab-graphrag" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <div>
              <h3>Local Hybrid GraphRAG Codebase Search</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Lexical BM25 (Lucene) + TF-IDF Vector Cosine Similarity + AST symbol connectivity ranking. Sub-millisecond local execution.
              </p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-secondary" onclick="setGraphSearchPreset('start studio server')">Studio Server</button>
              <button type="button" class="btn btn-secondary" onclick="setGraphSearchPreset('doku checkout payment')">DOKU Payment</button>
              <button type="button" class="btn btn-secondary" onclick="setGraphSearchPreset('token cache prefix')">Token Cache</button>
              <button type="button" class="btn btn-secondary" onclick="setGraphSearchPreset('anti slop verify')">Anti-Slop</button>
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 16px;">
            <div style="position: relative; flex: 1;">
              <input type="text" id="graph-search-input" class="text-input" placeholder="Enter natural language query or symbol name (e.g. 'verify candidate code sandbox')..." onkeydown="if(event.key==='Enter') runGraphSearchFromUi();" />
            </div>
            <select id="graph-topk-select" class="select-input" style="width: 120px;">
              <option value="3">Top 3</option>
              <option value="5" selected>Top 5</option>
              <option value="10">Top 10</option>
              <option value="20">Top 20</option>
            </select>
            <button type="button" id="btn-graph-search" class="btn btn-primary" onclick="runGraphSearchFromUi()">🔍 Search Graph</button>
          </div>
        </div>

        <div id="graph-results-container" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="result-terminal" style="text-align: center; color: var(--text-muted);">
            Type a query or click a preset above to search indexed codebase symbols and definitions.
          </div>
        </div>
      </div>
    </div>

    <!-- View: Skill Synthesizer & Pre-Disk Gate -->
    <div id="tab-synthesizer" class="view-pane">
      <div class="grid-2col" style="align-items: flex-start;">
        <!-- Left: Autonomous Skill Synthesizer -->
        <div class="panel-box">
          <h3>Autonomous Skill Synthesizer</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
            Scaffold and integrate production-grade bilingual skills, auto-registered into brainstorming and zero-to-prod orchestrators.
          </p>

          <div class="form-group" style="margin-top: 16px;">
            <label for="synth-name-input">Skill Name (kebab-case)</label>
            <input type="text" id="synth-name-input" class="text-input" placeholder="e.g. temporal-workflow-orchestrator" />
          </div>

          <div class="grid-2col">
            <div class="form-group">
              <label for="synth-cat-select">Domain Category</label>
              <select id="synth-cat-select" class="select-input">
                <option value="backend">Backend &amp; System Design</option>
                <option value="frontend">Frontend &amp; UI/UX</option>
                <option value="ai">Frontier AI &amp; MCP</option>
                <option value="saas">SaaS &amp; FinTech</option>
                <option value="security">Testing &amp; Security</option>
                <option value="data">Data &amp; Orchestration</option>
              </select>
            </div>
            <div class="form-group">
              <label for="synth-dest-select">Destination</label>
              <select id="synth-dest-select" class="select-input">
                <option value="project">Active Project (.agents/skills/)</option>
                <option value="plugin">Plugin Core (skills/)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="synth-repo-input">Source Repository / Pattern Path (Optional)</label>
            <input type="text" id="synth-repo-input" class="text-input" placeholder="e.g. https://github.com/temporalio/sdk-typescript or ./packages/core" />
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px;">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--text-muted); cursor: pointer;">
              <input type="checkbox" id="synth-dry-run" style="accent-color: var(--primary);" /> Dry Run (Preview Only)
            </label>
            <button type="button" id="btn-synthesize-skill" class="btn btn-primary" onclick="synthesizeSkillFromUi()">⚡ Synthesize Skill</button>
          </div>

          <pre id="synth-output-terminal" class="result-terminal" style="margin-top: 16px; max-height: 280px;">// Skill synthesis output will display here...</pre>
        </div>

        <!-- Right: Pre-Disk Verification Gate -->
        <div class="panel-box">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h3>Pre-Disk Verification Gate</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Atomic in-memory AST syntax, Anti-Slop, security taint, and micro-sandbox verification before writing to disk.
              </p>
            </div>
            <select id="gate-lang-select" class="select-input" style="width: auto; padding: 4px 10px;">
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="json">JSON</option>
            </select>
          </div>

          <div style="display: flex; gap: 6px; margin-top: 14px; margin-bottom: 8px;">
            <button type="button" class="btn-action" onclick="setGatePreset('valid')">Clean Code</button>
            <button type="button" class="btn-action" onclick="setGatePreset('catch-slop')">Empty Catch Slop</button>
            <button type="button" class="btn-action" onclick="setGatePreset('infinite-loop')">Infinite Loop</button>
            <button type="button" class="btn-action" onclick="setGatePreset('syntax-error')">Syntax Error</button>
          </div>

          <div class="form-group">
            <textarea id="gate-code-input" class="textarea-input" style="height: 180px; font-family: var(--font-mono); font-size: 0.82rem;" placeholder="// Paste candidate code here to test against the Pre-Disk Gate..."></textarea>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div id="gate-status-badge" style="font-size: 0.85rem; font-weight: 600; color: var(--text-muted);">Status: Ready</div>
            <button type="button" id="btn-verify-gate" class="btn btn-primary" onclick="verifyGateCandidateFromUi()">🛡️ Verify Candidate</button>
          </div>

          <pre id="gate-output-terminal" class="result-terminal" style="margin-top: 14px; max-height: 240px;">// Verification report will appear here...</pre>
        </div>
      </div>
    </div>

    <!-- View: Live Swarm Event Bus & SSE Stream -->
    <div id="tab-swarm-bus" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="panel-box">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <h3>Real-Time Swarm Concurrency Bus</h3>
                <span id="swarm-bus-status" class="stat-chip" style="background: rgba(16, 185, 129, 0.15); color: var(--success); border: 1px solid var(--success);">
                  ● Connected (SSE)
                </span>
              </div>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Live Server-Sent Events stream from the Swarm Dispatcher. Observes subagent lifecycles, memory writes, tool calls, and broadcast signals.
              </p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" id="btn-toggle-stream" class="btn btn-secondary" onclick="toggleSwarmStream()">Pause Stream</button>
              <button type="button" class="btn btn-ghost" onclick="clearSwarmStream()">Clear Terminal</button>
            </div>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 16px;">
            <input type="text" id="swarm-broadcast-input" class="text-input" placeholder="Broadcast inter-agent signal or coordination message..." onkeydown="if(event.key==='Enter') broadcastSwarmFromUi();" />
            <button type="button" class="btn btn-primary" onclick="broadcastSwarmFromUi()">📡 Broadcast Signal</button>
          </div>

          <div style="display: flex; gap: 8px; margin-top: 14px; align-items: center; flex-wrap: wrap;">
            <span style="font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600;">Filter:</span>
            <button type="button" class="pill-btn active" data-swarm-filter="all" onclick="filterSwarmEvents('all', this)">All Events</button>
            <button type="button" class="pill-btn" data-swarm-filter="agent" onclick="filterSwarmEvents('agent', this)">Agent Lifecycle</button>
            <button type="button" class="pill-btn" data-swarm-filter="tool" onclick="filterSwarmEvents('tool', this)">Tool Execution</button>
            <button type="button" class="pill-btn" data-swarm-filter="memory" onclick="filterSwarmEvents('memory', this)">Memory</button>
            <button type="button" class="pill-btn" data-swarm-filter="broadcast" onclick="filterSwarmEvents('broadcast', this)">Broadcasts</button>
          </div>
        </div>

        <div class="panel-box">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Streaming Event Stream (/api/swarm/stream)</span>
            <span id="swarm-event-count" style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--primary);">0 events captured</span>
          </div>
          <div id="swarm-live-log" class="result-terminal" style="min-height: 380px; max-height: 520px; overflow-y: auto; font-size: 0.8rem; line-height: 1.6;">
            // Connecting to real-time Swarm Event Bus SSE stream...
          </div>
        </div>
      </div>
    </div>

    <!-- View: Smart Project Stack Detector -->
    <div id="tab-detector" class="view-pane">
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="panel-box">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;">
            <div>
              <h3>🔍 Smart Project Stack Detector &amp; Auto-Bundler</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">
                Inspects workspace files (package.json, Cargo.toml, go.mod, pubspec.yaml, wrangler.toml, Dockerfile, etc.) to automatically detect frameworks and recommend a tailored bundle of specialized Vibes-Plug skills.
              </p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-secondary" onclick="runStackDetect(false)">Inspect Workspace</button>
              <button type="button" class="btn btn-primary" onclick="runStackDetect(true)">⚡ Inspect &amp; Inject Bundle</button>
            </div>
          </div>

          <div style="margin-top: 16px;">
            <div class="form-group" style="margin-bottom: 0;">
              <label for="detect-dir-input">Target Project Directory (defaults to current project root)</label>
              <div style="display: flex; gap: 10px;">
                <input type="text" id="detect-dir-input" class="text-input" placeholder="Leave empty for current workspace or enter absolute path..." style="flex: 1;" />
                <button type="button" class="btn btn-primary" onclick="runStackDetect(false)">Run Detection</button>
              </div>
            </div>
          </div>
        </div>

        <div class="grid-2col" style="gap: 20px;">
          <div class="panel-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Detected Stacks &amp; Heuristics</span>
              <span id="detect-stack-count" style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--primary);">0 Stacks</span>
            </div>
            <div id="detect-stacks-list" style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
              <div style="color: var(--text-muted); font-size: 0.85rem;">Click 'Run Detection' to scan the workspace.</div>
            </div>

            <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Trigger Rules &amp; Manifest Sources</span>
            <div id="detect-rules-list" style="margin-top: 8px; display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto;">
              <!-- Rules output -->
            </div>
          </div>

          <div class="panel-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Recommended Skill Bundle</span>
              <span id="detect-skills-count" style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--success);">0 Skills</span>
            </div>
            <div id="detect-skills-container" style="display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow-y: auto;">
              <!-- Recommended skills list -->
            </div>
            <div style="margin-top: 16px; display: flex; justify-content: flex-end; gap: 10px;">
              <button type="button" id="btn-detect-apply" class="btn btn-primary" style="display: none;" onclick="runStackDetect(true)">Install Detected Skills to .agents/skills/</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>

  <!-- Floating Recipe Builder Drawer (Multi-select) -->
  <div id="recipe-builder-drawer" class="recipe-drawer" style="display: none;">
    <div class="drawer-count">
      <span id="drawer-selected-count">0</span> Skills Selected
    </div>
    <div class="drawer-actions">
      <button type="button" class="btn btn-primary" onclick="injectSelectedSkills()">Inject to Project</button>
      <button type="button" class="btn btn-secondary" onclick="exportSelectedJson()">Export JSON</button>
      <button type="button" class="btn btn-secondary" onclick="copySelectedCli()">Copy CLI</button>
      <button type="button" class="btn btn-ghost" onclick="clearSelectedSkills()">Clear</button>
    </div>
  </div>

  <!-- Skill Detail Modal -->
  <div id="skill-modal" class="modal-backdrop">
    <div class="modal-content">
      <div class="modal-header">
        <h2 id="modal-skill-title">skill-name</h2>
        <button type="button" id="modal-close" class="close-btn" aria-label="Close modal">&times;</button>
      </div>
      <div id="modal-skill-body" class="modal-body">
        <!-- Content -->
      </div>
      <div class="modal-footer">
        <button type="button" id="modal-copy-prompt" class="btn btn-secondary">Copy Trigger Prompt</button>
        <button type="button" id="modal-inject-btn" class="btn btn-primary">Inject into Local Project</button>
      </div>
    </div>
  </div>

  <!-- Toast Notification -->
  <div id="toast" class="toast">
    <span id="toast-message">Message</span>
  </div>

  <footer>
    <p>Vibes-Plug Pro v${ECOSYSTEM_META.version} &bull; Model-Agnostic AI Swarm Architecture &bull; Roedy Rustam &bull; ${ECOSYSTEM_META.skillCount} Skills</p>
  </footer>

  <script>
    let allSkills = [];
    let currentCategory = 'all';
    let searchQuery = '';
    let activeModalSkill = null;
    const selectedSkills = new Set();
    const studioPort = ${currentPort};

    function showToast(message) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-message').textContent = message;
      toast.style.display = 'flex';
      setTimeout(() => { toast.style.display = 'none'; }, 3500);
    }

    // Tab Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-tab');
        document.getElementById(targetId).classList.add('active');
        if (targetId === 'tab-memory') loadMemoryView();
        if (targetId === 'tab-dag') loadDagPreset(currentDagPreset);
        if (targetId === 'tab-engines') { loadCacheStatus(); loadFinOpsStatus(); }
        if (targetId === 'tab-bridge') loadBridgeView();
        if (targetId === 'tab-swarm-bus') initSwarmBusStream();
        if (targetId === 'tab-detector') runStackDetect(false);
      });
    });

    // Category Filter Pills
    document.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.getAttribute('data-category');
        renderSkills();
      });
    });

    // Search input
    const searchInput = document.getElementById('skill-search');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      renderSkills();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape') {
        closeModal();
      }
    });

    // Modal controls
    const modal = document.getElementById('skill-modal');
    document.getElementById('modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    function closeModal() {
      modal.classList.remove('open');
      activeModalSkill = null;
    }

    async function openSkillModal(skillName) {
      try {
        const res = await fetch(\`/api/skills/\${skillName}\`);
        if (!res.ok) throw new Error('Failed to load skill details');
        const data = await res.json();
        activeModalSkill = data;

        document.getElementById('modal-skill-title').textContent = data.name;
        document.getElementById('modal-skill-body').innerHTML = \`<pre>\${escapeHtml(data.content)}</pre>\`;
        
        const injectBtn = document.getElementById('modal-inject-btn');
        if (data.isInstalled) {
          injectBtn.textContent = 'Already Installed Locally';
          injectBtn.style.opacity = '0.7';
          injectBtn.disabled = true;
        } else {
          injectBtn.textContent = 'Inject into Local Project (.agents/skills)';
          injectBtn.style.opacity = '1';
          injectBtn.disabled = false;
        }

        modal.classList.add('open');
      } catch (err) {
        showToast('Error loading skill: ' + err.message);
      }
    }

    document.getElementById('modal-copy-prompt').addEventListener('click', () => {
      if (!activeModalSkill) return;
      const promptText = \`Use the \${activeModalSkill.name} skill to execute this task following standard operating procedures.\`;
      navigator.clipboard.writeText(promptText);
      showToast('Copied trigger prompt to clipboard!');
    });

    document.getElementById('modal-inject-btn').addEventListener('click', async () => {
      if (!activeModalSkill) return;
      try {
        const res = await fetch('/api/inject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skill: activeModalSkill.name })
        });
        const result = await res.json();
        if (result.success) {
          showToast(\`Injected '\${activeModalSkill.name}' successfully!\`);
          activeModalSkill.isInstalled = true;
          document.getElementById('modal-inject-btn').textContent = 'Already Installed Locally';
          document.getElementById('modal-inject-btn').disabled = true;
          loadData();
        } else {
          showToast(result.error || 'Failed to inject');
        }
      } catch (err) {
        showToast('Error injecting skill: ' + err.message);
      }
    });

    function escapeHtml(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Multi-select Recipe Builder Handlers
    function toggleSkillSelection(skillName, e) {
      if (e) e.stopPropagation();
      if (selectedSkills.has(skillName)) {
        selectedSkills.delete(skillName);
      } else {
        selectedSkills.add(skillName);
      }
      updateDrawer();
      renderSkills();
    }

    function updateDrawer() {
      const drawer = document.getElementById('recipe-builder-drawer');
      const countEl = document.getElementById('drawer-selected-count');
      countEl.textContent = selectedSkills.size;
      drawer.style.display = selectedSkills.size > 0 ? 'flex' : 'none';
    }

    function clearSelectedSkills() {
      selectedSkills.clear();
      updateDrawer();
      renderSkills();
    }

    async function injectSelectedSkills() {
      if (selectedSkills.size === 0) return;
      try {
        const res = await fetch('/api/recipes/inject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skills: Array.from(selectedSkills) })
        });
        const result = await res.json();
        if (result.success) {
          showToast(\`Successfully injected \${result.count} skills into .agents/skills/\`);
          clearSelectedSkills();
          loadData();
        } else {
          showToast('Injection failed: ' + result.error);
        }
      } catch (err) {
        showToast('Error: ' + err.message);
      }
    }

    function exportSelectedJson() {
      const payload = {
        name: 'custom-bundle',
        version: '1.0.0',
        skills: Array.from(selectedSkills)
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      navigator.clipboard.writeText(jsonStr);
      showToast('Copied recipe JSON bundle to clipboard!');
    }

    function copySelectedCli() {
      const skillList = Array.from(selectedSkills).join(' ');
      const cmd = \`vibes add \${skillList}\`;
      navigator.clipboard.writeText(cmd);
      showToast(\`Copied CLI command: "\${cmd}"\`);
    }

    // Render Skills Grid
    function renderSkills() {
      const container = document.getElementById('skills-container');
      const filtered = allSkills.filter(s => {
        const matchesCategory = (currentCategory === 'all' || s.domain === currentCategory);
        const matchesQuery = !searchQuery || s.name.toLowerCase().includes(searchQuery) || s.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesQuery;
      });

      if (filtered.length === 0) {
        container.innerHTML = \`<div style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--text-muted);">
          No skills found matching your filter criteria.
        </div>\`;
        return;
      }

      container.innerHTML = filtered.map(s => {
        const isSelected = selectedSkills.has(s.name);
        return \`
          <div class="skill-card \${isSelected ? 'selected' : ''}" role="button" tabindex="0" onclick="openSkillModal('\${s.name}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSkillModal('\${s.name}')}">
            <div>
              <div class="skill-header">
                <div class="skill-title-group">
                  <input type="checkbox" class="skill-select-box" aria-label="Select \${s.name}" \${isSelected ? 'checked' : ''} onclick="toggleSkillSelection('\${s.name}', event)" />
                  <span class="skill-title">\${s.name}</span>
                </div>
                <span class="skill-badge" style="background: \${s.domainColor}22; color: \${s.domainColor}; border-color: \${s.domainColor}44;">
                  \${s.domainLabel.split(' ')[0]}
                </span>
              </div>
              <p class="skill-desc">\${escapeHtml(s.description)}</p>
            </div>
            <div class="skill-footer">
              <div class="installed-status">
                <span class="status-dot \${s.isInstalled ? 'installed' : 'available'}"></span>
                <span>\${s.isInstalled ? 'Installed' : 'Available'}</span>
              </div>
              <button type="button" class="btn-action" onclick="event.stopPropagation(); openSkillModal('\${s.name}')">View Details</button>
            </div>
          </div>
        \`;
      }).join('');
    }

    // Render Subagents
    function renderSubagents(subagents) {
      const container = document.getElementById('subagents-container');
      container.innerHTML = subagents.map(a => \`
        <div class="subagent-card" data-subagent-id="\${a.id}">
          <div class="subagent-header">
            <span class="subagent-name">\${a.name}</span>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="subagent-live-badge" data-subagent-badge="\${a.id}">READY</span>
              <span class="subagent-topology">\${a.topology}</span>
            </div>
          </div>
          <p class="subagent-role">\${a.role}</p>
          <div>
            <div class="subagent-skills-label">Bound Skills (\${a.skills.length}):</div>
            <div class="subagent-skills-list" style="margin-top: 8px;">
              \${a.skills.map(s => \`<span class="subagent-skill-tag" onclick="openSkillModal('\${s}')" style="cursor: pointer;">\${s}</span>\`).join('')}
            </div>
          </div>
        </div>
      \`).join('');
    }

    // Swarm Planner & Simulator Handlers
    function setSwarmPreset(type) {
      const input = document.getElementById('swarm-task-input');
      const reasoningSelect = document.getElementById('swarm-reasoning-select');
      if (type === 'saas') {
        input.value = 'Build a multi-tenant SaaS with DOKU QRIS billing, Next.js 16 UI, and Supabase RLS';
        if (reasoningSelect) reasoningSelect.value = 'deep';
      } else if (type === 'api') {
        input.value = 'Design a spec-driven contract API with TypeSpec, OpenAPI 3.1, and BDD contract testing';
        if (reasoningSelect) reasoningSelect.value = 'balanced';
      } else if (type === 'audit') {
        input.value = 'Perform strict security audit and formal verification of billing state machines';
        if (reasoningSelect) reasoningSelect.value = 'exhaustive';
      }
      runSwarmPlan();
    }

    function clearSwarmStageTimers() {
      if (Array.isArray(window.__swarmStageTimers)) {
        for (const t of window.__swarmStageTimers) clearTimeout(t);
      }
      window.__swarmStageTimers = [];
    }

    function setSubagentCardState(agentId, state) {
      if (!agentId) return;
      const cards = document.querySelectorAll('.subagent-card[data-subagent-id]');
      cards.forEach(function(card) {
        if (agentId !== '*' && card.getAttribute('data-subagent-id') !== agentId) return;
        const badge = card.querySelector('[data-subagent-badge]');
        card.classList.remove('agent-active', 'agent-done');
        if (badge) badge.classList.remove('is-active', 'is-done');
        if (state === 'ACTIVE') {
          card.classList.add('agent-active');
          if (badge) {
            badge.classList.add('is-active');
            badge.textContent = 'ACTIVE';
          }
        } else if (state === 'VERIFIED') {
          card.classList.add('agent-done');
          if (badge) {
            badge.classList.add('is-done');
            badge.textContent = 'VERIFIED';
          }
        } else if (badge) {
          badge.textContent = state || 'READY';
        }
      });
    }

    function renderSwarmTopologyStage(plan, animateWorkers) {
      const stage = document.getElementById('swarm-live-stage');
      if (!stage || !plan) return;
      clearSwarmStageTimers();

      const workers = Array.isArray(plan.subagents) ? plan.subagents : [];
      const rowCount = Math.max(workers.length, 1);
      const svgH = Math.max(180, 44 + rowCount * 48);
      const midY = svgH / 2;

      let edgesIn = '';
      let edgesOut = '';
      let workerNodes = '';
      for (let i = 0; i < workers.length; i++) {
        const w = workers[i];
        const y = 36 + i * 48;
        const pIn = 'M 178 ' + midY + ' C 235 ' + midY + ', 235 ' + y + ', 290 ' + y;
        const pOut = 'M 490 ' + y + ' C 545 ' + y + ', 545 ' + midY + ', 600 ' + midY;
        const edgeCls = animateWorkers ? 'swarm-topo-edge' : 'swarm-topo-edge done';
        const nodeCls = animateWorkers ? 'swarm-topo-node' : 'swarm-topo-node done';
        edgesIn += '<path id="st-in-' + i + '" class="' + edgeCls + '" d="' + pIn + '" />';
        edgesOut += '<path id="st-out-' + i + '" class="' + edgeCls + '" d="' + pOut + '" />';
        if (animateWorkers) {
          edgesIn += '<circle id="st-pkt-' + i + '" r="3.5" fill="#10b981" opacity="0.9"><animateMotion dur="' + (0.9 + (i % 3) * 0.25).toFixed(2) + 's" repeatCount="indefinite" path="' + pIn + '" /></circle>';
        }
        const label = escapeHtml(String(w.name || w.subagent || w.skill || 'Worker')).slice(0, 24);
        const skillTag = escapeHtml(String(w.subagent || w.skill || 'agent')).slice(0, 24);
        workerNodes += '<rect id="st-node-' + i + '" class="' + nodeCls + '" x="290" y="' + (y - 18) + '" width="200" height="36" rx="7" />' +
          '<text x="390" y="' + (y - 2) + '" text-anchor="middle" fill="#e2e8f0" font-size="11" font-family="monospace">' + label + '</text>' +
          '<text x="390" y="' + (y + 11) + '" text-anchor="middle" fill="#22d3ee" font-size="9.5" font-family="monospace">@' + skillTag + '</text>';
      }

      const topoLabel = escapeHtml(String(plan.topology || 'fan-out')).toUpperCase();
      const budgetLabel = escapeHtml(String(plan.reasoningProfile || 'balanced')).toUpperCase();
      const statusText = animateWorkers ? 'EXECUTING (' + workers.length + ' WORKERS)' : 'TOPOLOGY READY (' + workers.length + ' WORKERS)';
      const statusColor = animateWorkers ? '#10b981' : '#22d3ee';

      stage.style.display = 'flex';
      stage.innerHTML =
        '<div class="swarm-topo-stage-head">' +
          '<span>SWARM TOPOLOGY: <strong style="color:#22d3ee;">' + topoLabel + '</strong> | THINKING: <strong>' + budgetLabel + '</strong></span>' +
          '<span id="swarm-stage-status" style="color:' + statusColor + ';">' + statusText + '</span>' +
        '</div>' +
        '<svg viewBox="0 0 780 ' + svgH + '" style="width:100%;height:' + svgH + 'px;display:block;">' +
          edgesIn +
          edgesOut +
          '<rect class="swarm-topo-node ' + (animateWorkers ? 'active' : 'done') + '" x="18" y="' + (midY - 24) + '" width="160" height="48" rx="8" />' +
          '<text x="98" y="' + (midY - 3) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold" font-family="monospace">DIRECTOR</text>' +
          '<text x="98" y="' + (midY + 12) + '" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="monospace">' + topoLabel + '</text>' +
          workerNodes +
          '<rect id="st-synth" class="swarm-topo-node" x="600" y="' + (midY - 24) + '" width="162" height="48" rx="8" />' +
          '<text x="681" y="' + (midY - 3) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold" font-family="monospace">SYNTHESIS</text>' +
          '<text x="681" y="' + (midY + 12) + '" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="monospace">ANTI-SLOP GATE</text>' +
        '</svg>';

      setSubagentCardState('*', 'READY');
      for (let i = 0; i < workers.length; i++) {
        const agentId = workers[i].subagent;
        if (animateWorkers) {
          setSubagentCardState(agentId, 'QUEUED');
          const tStart = setTimeout(function() {
            const eIn = document.getElementById('st-in-' + i);
            const node = document.getElementById('st-node-' + i);
            if (eIn) eIn.classList.add('active');
            if (node) node.classList.add('active');
            setSubagentCardState(agentId, 'ACTIVE');
          }, i * 260);
          const tDone = setTimeout(function() {
            const eIn = document.getElementById('st-in-' + i);
            const eOut = document.getElementById('st-out-' + i);
            const node = document.getElementById('st-node-' + i);
            if (eIn) { eIn.classList.remove('active'); eIn.classList.add('done'); }
            if (eOut) eOut.classList.add('active');
            if (node) { node.classList.remove('active'); node.classList.add('done'); }
            setSubagentCardState(agentId, 'VERIFIED');
          }, i * 260 + 620);
          window.__swarmStageTimers.push(tStart, tDone);
        } else {
          setSubagentCardState(agentId, 'QUEUED');
        }
      }

      if (animateWorkers && workers.length > 0) {
        const totalMs = (workers.length - 1) * 260 + 950;
        const tFinish = setTimeout(function() {
          for (let i = 0; i < workers.length; i++) {
            const eOut = document.getElementById('st-out-' + i);
            if (eOut) { eOut.classList.remove('active'); eOut.classList.add('done'); }
          }
          const synth = document.getElementById('st-synth');
          const stText = document.getElementById('swarm-stage-status');
          if (synth) synth.classList.add('done');
          if (stText) {
            stText.style.color = '#22d3ee';
            stText.textContent = 'VERIFIED (' + workers.length + '/' + workers.length + ' COMPLETE)';
          }
        }, totalMs);
        window.__swarmStageTimers.push(tFinish);
      }
    }

    async function runSwarmPlan() {
      const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
      const reasoningSelect = document.getElementById('swarm-reasoning-select');
      const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
      const term = document.getElementById('swarm-plan-output');
      term.textContent = '// Synthesizing Swarm Topology for: ' + task + ' [' + reasoning + ']...';

      try {
        const res = await fetch('/api/swarm/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task, reasoning })
        });
        const data = await res.json();
        if (data.success) {
          term.textContent = JSON.stringify(data.plan, null, 2);
          renderSwarmTopologyStage(data.plan, false);
          showToast('Topology: ' + data.plan.topology.toUpperCase() + ' | Budget: ' + data.plan.reasoningProfile.toUpperCase());
        }
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
      }
    }

    async function runSwarmExecute() {
      const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
      const reasoningSelect = document.getElementById('swarm-reasoning-select');
      const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
      const term = document.getElementById('swarm-plan-output');
      term.textContent = '// Running Autonomous Swarm simulation with ' + reasoning + ' budget...';

      try {
        const res = await fetch('/api/swarm/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task, reasoning })
        });
        const data = await res.json();
        if (data.success) {
          term.textContent = data.logs.join('\\n');
          if (data.plan) renderSwarmTopologyStage(data.plan, true);
          showToast('Swarm simulation complete (' + (data.plan?.reasoningProfile || 'balanced').toUpperCase() + ')');
        }
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
      }
    }

    async function runSwarmDispatch() {
      const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
      const reasoningSelect = document.getElementById('swarm-reasoning-select');
      const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
      const term = document.getElementById('swarm-plan-output');
      term.textContent = '// Dispatching Native Swarm Workers onto Event Bus...';

      try {
        const res = await fetch('/api/swarm/dispatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task, reasoning })
        });
        const data = await res.json();
        if (data.success) {
          term.textContent = Array.isArray(data.traceLogs) ? data.traceLogs.join('\\n') : JSON.stringify(data, null, 2);
          if (data.plan) renderSwarmTopologyStage(data.plan, true);
          showToast('Dispatched ' + (data.workers ? data.workers.length : 0) + ' native workers');
        }
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
      }
    }

    // Custom Agent Creator Handler
    async function createCustomAgentFromUi() {
      const name = document.getElementById('agent-name-input').value.trim();
      const description = document.getElementById('agent-desc-input').value.trim();
      const platform = document.getElementById('agent-platform-select').value;
      const skillsRaw = document.getElementById('agent-skills-input').value.trim();

      if (!name) {
        showToast('Agent name is required!');
        return;
      }

      const skills = skillsRaw ? skillsRaw.split(',').map(s => s.trim()).filter(Boolean) : ['senior-frontend', 'anti-slop'];

      try {
        const res = await fetch('/api/agents/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description, platform, skills })
        });
        const data = await res.json();
        if (data.success) {
          showToast(\`Custom agent '\${name}' created successfully across platforms!\`);
          document.getElementById('agent-name-input').value = '';
          document.getElementById('agent-desc-input').value = '';
          document.getElementById('agent-skills-input').value = '';
        } else {
          showToast('Failed to create agent: ' + data.error);
        }
      } catch (err) {
        showToast('Error: ' + err.message);
      }
    }

    // Memory View Handlers
    async function loadMemoryView() {
      const term = document.getElementById('memory-log-container');
      const badge = document.getElementById('mem-count-badge');
      try {
        const res = await fetch('/api/memory');
        const data = await res.json();
        if (data.success && data.memory) {
          const decisions = data.memory.decisions || [];
          badge.textContent = \`\${decisions.length} decisions logged\`;
          if (decisions.length === 0) {
            term.textContent = '// No decisions logged yet. Use the form above or "vibes memory record" to persist decisions.';
          } else {
            term.textContent = decisions.map(d => \`[\${d.timestamp.slice(0, 10)}] (\${d.category}) \${d.decision} [Skills: \${d.skillsInvolved.join(', ') || 'core'}]\`).join('\\n\\n');
          }
        }
      } catch (err) {
        term.textContent = '// Error loading memory: ' + err.message;
      }
    }

    async function recordDecisionFromUi() {
      const decision = document.getElementById('mem-text-input').value.trim();
      const category = document.getElementById('mem-cat-select').value;
      if (!decision) {
        showToast('Decision text is required!');
        return;
      }
      try {
        const res = await fetch('/api/memory/record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ decision, category })
        });
        const data = await res.json();
        if (data.success) {
          showToast('Decision logged to episodic memory!');
          document.getElementById('mem-text-input').value = '';
          loadMemoryView();
        }
      } catch (err) {
        showToast('Error: ' + err.message);
      }
    }

    async function generateCheckpointFromUi() {
      try {
        const res = await fetch('/api/memory/checkpoint', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          showToast(\`Generated CHECKPOINT.md (~ \${data.checkpoint.tokensApprox} tokens)\`);
        }
      } catch (err) {
        showToast('Error: ' + err.message);
      }
    }

    // Render Recipes
    function renderRecipes(recipes) {
      const container = document.getElementById('recipes-container');
      container.innerHTML = Object.entries(recipes).map(([key, r]) => \`
        <div class="recipe-card">
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span class="recipe-title">\${r.title}</span>
              <span class="stat-chip" style="color: var(--primary);">\${r.skills.length} skills</span>
            </div>
            <p class="recipe-desc">\${r.description}</p>
            <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 6px;">
              \${r.skills.map(s => \`<span class="subagent-skill-tag">\${s}</span>\`).join('')}
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end; padding-top: 10px;">
            <button type="button" class="btn-action" onclick="applyRecipe('\${key}')">Apply Recipe via CLI</button>
          </div>
        </div>
      \`).join('');
    }

    function applyRecipe(key) {
      const cmd = \`vibes recipe apply \${key}\`;
      navigator.clipboard.writeText(cmd);
      showToast(\`Copied command: "\${cmd}" to clipboard!\`);
    }

    // Remote MCP Console Handlers
    function copyMcpUrl() {
      const url = \`http://localhost:\${studioPort}/sse\`;
      navigator.clipboard.writeText(url);
      showToast('Copied Remote MCP SSE URL to clipboard!');
    }

    function copyIdeConfig() {
      const cfg = JSON.stringify({
        mcpServers: {
          "vibes-plug": {
            url: \`http://localhost:\${studioPort}/sse\`
          }
        }
      }, null, 2);
      navigator.clipboard.writeText(cfg);
      showToast('Copied IDE configuration to clipboard!');
    }

    function copyMcpOutput() {
      const out = document.getElementById('mcp-output-terminal').textContent;
      navigator.clipboard.writeText(out);
      showToast('Copied output JSON to clipboard!');
    }

    const TOOL_SAMPLES = {
      vibes_list_skills: '{}',
      vibes_get_skill: '{\\n  "skillName": "senior-frontend"\\n}',
      vibes_ast_query: '{\\n  "action": "symbols",\\n  "filePath": "bin/vibes.mjs"\\n}',
      vibes_eval_sql: '{\\n  "sql": "CREATE TABLE users (id UUID PRIMARY KEY, email TEXT NOT NULL);"\\n}',
      vibes_arbitrate_code: '{\\n  "candidates": [\\n    { "id": "A", "label": "Draft A", "code": "export const add = (a: number, b: number): number => a + b;" }\\n  ]\\n}',
      vibes_verify_invariants: '{\\n  "typeScriptCode": "type Status = \\"idle\\" | \\"running\\" | \\"done\\";"\\n}',
      vibes_compile_cache: '{}',
      vibes_memory: '{\\n  "action": "query",\\n  "text": "Architecture"\\n}',
      vibes_swarm: '{\\n  "taskDescription": "Build a secure webhook handler for DOKU SNAP BI",\\n  "reasoningProfile": "deep"\\n}',
      vibes_batch: '{\\n  "calls": [\\n    { "tool": "vibes_list_skills", "arguments": {} },\\n    { "tool": "vibes_memory", "arguments": { "action": "checkpoint" } }\\n  ]\\n}',
      vibes_critic_validate: '{\\n  "target": "function saveUser(user: any) {\\n  return db.query(\\"SELECT * FROM users WHERE id = \\" + user.id);\\n}",\\n  "language": "typescript",\\n  "strictness": "standard"\\n}',
      vibes_visual_audit: '{\\n  "target": "<button className=\\"rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums\\">Pay Rp 150.000</button>",\\n  "viewport": "desktop"\\n}',
      vibes_eval_sandbox: '{\\n  "code": "const arr = [1, 2, 3]; arr.map(x => x * 10);",\\n  "timeoutMs": 500\\n}',
      vibes_swarm_dispatch: '{\\n  "task": "Build DOKU payment integration with Postgres RLS",\\n  "concurrency": 2,\\n  "reasoning": "deep"\\n}',
      vibes_finops_report: '{\\n  "action": "status"\\n}',
      vibes_graph_query: '{\\n  "symbolName": "startStudioServer"\\n}',
      vibes_pr_review: '{\\n  "target": "HEAD~1"\\n}',
      vibes_self_heal: '{\\n  "command": "npm test",\\n  "dryRun": true\\n}',
      vibes_registry_search: '{\\n  "query": "payment"\\n}',
      vibes_registry_install: '{\\n  "skillName": "spec-driven-development-expert"\\n}'
    };

    function onMcpToolChange() {
      const select = document.getElementById('mcp-tool-select');
      const tool = select.value;
      const input = document.getElementById('mcp-payload-input');
      input.value = TOOL_SAMPLES[tool] || '{}';
    }

    async function executeMcpTool() {
      const tool = document.getElementById('mcp-tool-select').value;
      const payloadStr = document.getElementById('mcp-payload-input').value;
      const term = document.getElementById('mcp-output-terminal');
      const elapsedEl = document.getElementById('mcp-elapsed');
      const execBtn = document.getElementById('mcp-exec-btn');

      let args = {};
      try {
        args = JSON.parse(payloadStr);
      } catch (err) {
        showToast('Invalid JSON in arguments: ' + err.message);
        return;
      }

      term.textContent = '// Executing ' + tool + ' via Remote MCP...';
      execBtn.disabled = true;
      execBtn.textContent = 'Executing...';

      try {
        const start = performance.now();
        const res = await fetch('/api/mcp/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool, arguments: args })
        });
        const data = await res.json();
        const elapsed = Math.round(performance.now() - start);
        elapsedEl.textContent = \`Latency: \${elapsed}ms\`;
        term.textContent = JSON.stringify(data, null, 2);
        showToast(\`Executed \${tool} successfully (\${elapsed}ms)\`);
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
        showToast('Execution error: ' + err.message);
      } finally {
        execBtn.disabled = false;
        execBtn.textContent = 'Execute Tool';
      }
    }

    // Load initial data
    async function loadData() {
      try {
        const [skillsRes, subagentsRes, recipesRes, statusRes] = await Promise.all([
          fetch('/api/skills'),
          fetch('/api/subagents'),
          fetch('/api/recipes'),
          fetch('/api/status')
        ]);

        allSkills = await skillsRes.json();
        const subagents = await subagentsRes.json();
        const recipes = await recipesRes.json();
        const status = await statusRes.json();

        document.getElementById('stat-total-skills').textContent = allSkills.length;
        document.getElementById('stat-installed-skills').textContent = status.installedCount;
        
        renderSkills();
        renderSubagents(subagents);
        renderRecipes(recipes);
        onMcpToolChange();
        loadCacheStatus();
        loadFinOpsStatus();
      } catch (err) {
        showToast('Failed to load studio data: ' + err.message);
      }
    }

    async function recompileCacheFromUi() {
      const btn = document.getElementById('btn-recompile-cache');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Recompiling...';
      }
      try {
        const res = await fetch('/api/cache/compile', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          showToast('Prompt cache prefix recompiled and locked!');
          await loadCacheStatus();
        }
      } catch (err) {
        showToast('Recompile error: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Recompile Prefix';
        }
      }
    }

    async function loadCacheStatus() {
      try {
        const res = await fetch('/api/cache/status');
        const data = await res.json();
        if (data.success) {
          const statsEl = document.getElementById('cache-stats-text');
          const savingsEl = document.getElementById('cache-savings-text');
          if (statsEl) {
            statsEl.innerHTML = 'Prefix Size: ~' + data.estimatedTokens + ' tokens (' + data.byteSize + ' bytes)<br>TTFT Speedup: ' + data.economics.estimatedTtfSpeedup + '<br>Status: Locked (.cache-prefix.json)';
          }
          if (savingsEl) {
            savingsEl.innerHTML = 'Anthropic Claude (90% off) : Save $' + data.economics.claudeSavingsPer1k + ' / 1k reqs<br>Google Gemini (75% off)    : Save $' + data.economics.geminiSavingsPer1k + ' / 1k reqs<br>OpenAI o3/GPT-5 (50% off)  : Save $' + data.economics.openAiSavingsPer1k + ' / 1k reqs';
          }
        }
      } catch {
        // Fallback
      }
    }

    async function loadFinOpsStatus() {
      try {
        const res = await fetch('/api/finops');
        const json = await res.json();
        if (json.success && json.data) {
          const d = json.data;
          const savedEl = document.getElementById('stat-finops-saved');
          if (savedEl) {
            savedEl.textContent = '$' + (d.economics.primaryEstSavedUsd || '0.000');
          }
          const realizedEl = document.getElementById('finops-realized-text');
          if (realizedEl) {
            realizedEl.innerHTML = 'Realized Savings: $' + (d.economics.primaryEstSavedUsd || '0.000') + ' USD<br>' +
              'Cached Tokens: ' + (d.tokens.cachedTotal || 0).toLocaleString() + ' / ' + (d.tokens.inputTotal || 0).toLocaleString() + ' (' + (d.economics.cacheHitRatio || '0.0%') + ' hit ratio)<br>' +
              'Total Turns Tracked: ' + (d.totalRequests || 0);
          }
        }
      } catch {
        // Fallback
      }
    }

    async function resetFinOpsFromUi() {
      try {
        const res = await fetch('/api/finops/reset', { method: 'POST' });
        const json = await res.json();
        if (json.success) {
          showToast('FinOps telemetry reset successfully');
          await loadFinOpsStatus();
        }
      } catch (err) {
        showToast('Reset error: ' + err.message);
      }
    }

    async function autoConfigureMcpFromUi(client) {
      try {
        showToast('Configuring MCP for ' + client + '...');
        const res = await fetch('/api/mcp/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ client })
        });
        const json = await res.json();
        if (json.success && json.results) {
          const summary = json.results.map(r => r.client + ': ' + r.status).join(', ');
          showToast('MCP Setup: ' + summary);
        } else {
          showToast('Setup error: ' + (json.error || 'Failed'));
        }
      } catch (err) {
        showToast('Setup error: ' + err.message);
      }
    }

    async function evalSandboxFromUi() {
      const btn = document.getElementById('btn-eval-sandbox');
      const codeInput = document.getElementById('sandbox-code-input');
      const term = document.getElementById('sandbox-output-terminal');
      if (!codeInput || !term) return;

      const code = codeInput.value;
      if (!code.trim()) {
        showToast('Please enter code to evaluate in sandbox');
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Running...';
      }
      term.textContent = '// Executing isolated micro-sandbox evaluation...';

      try {
        const res = await fetch('/api/sandbox/eval', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, timeoutMs: 1000 })
        });
        const data = await res.json();
        term.textContent = JSON.stringify(data, null, 2);
        if (data.success) {
          showToast('Sandbox execution completed (' + data.executionTimeMs + 'ms)');
        } else {
          showToast('Sandbox execution error: ' + (data.error || 'Failed'));
        }
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
        showToast('Sandbox error: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = '▶ Run in Sandbox';
        }
      }
    }

    let currentDagPreset = 'zero-to-prod';
    let dagPresetsData = null;

    async function loadDagPreset(presetId) {
      currentDagPreset = presetId || 'zero-to-prod';
      const select = document.getElementById('dag-preset-select');
      if (select) select.value = currentDagPreset;

      if (!dagPresetsData) {
        try {
          const res = await fetch('/api/dag/presets');
          dagPresetsData = await res.json();
        } catch {
          return;
        }
      }

      const preset = dagPresetsData[currentDagPreset];
      if (!preset) return;

      renderDagGraph(preset);
    }

    function renderDagGraph(preset) {
      const container = document.getElementById('dag-nodes-container');
      if (!container) return;

      container.innerHTML = preset.nodes.map(function(node) {
        return '<div class="dag-node" id="node-' + node.id + '">' +
          '<div class="dag-node-header">' +
            '<span>' + node.label + '</span>' +
            '<span class="dag-node-budget">' + node.budget + '</span>' +
          '</div>' +
          '<div class="dag-node-skill">@' + node.skill + '</div>' +
          '<div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 4px;">Role: ' + node.domain.toUpperCase() + '</div>' +
        '</div>';
      }).join('');

      setTimeout(() => {
        drawDagEdges(preset);
      }, 50);
    }

    function drawDagEdges(preset) {
      const svg = document.getElementById('dag-svg');
      const container = document.getElementById('dag-canvas-container');
      if (!svg || !container) return;

      const containerRect = container.getBoundingClientRect();
      svg.setAttribute('width', containerRect.width);
      svg.setAttribute('height', containerRect.height);

      let paths = '';
      for (const edge of preset.edges) {
        const fromEl = document.getElementById('node-' + edge.from);
        const toEl = document.getElementById('node-' + edge.to);
        if (!fromEl || !toEl) continue;

        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        const x1 = (fromRect.right - containerRect.left);
        const y1 = (fromRect.top + fromRect.height / 2 - containerRect.top);
        const x2 = (toRect.left - containerRect.left);
        const y2 = (toRect.top + toRect.height / 2 - containerRect.top);

        const dx = (x2 - x1) / 2;
        const d = 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + dx) + ' ' + y1 + ', ' + (x2 - dx) + ' ' + y2 + ', ' + x2 + ' ' + y2;
        paths += '<path class="dag-edge-path" data-from="' + escapeHtml(edge.from) + '" data-to="' + escapeHtml(edge.to) + '" d="' + d + '" fill="none" stroke="rgba(6, 182, 212, 0.45)" stroke-width="2.5" stroke-dasharray="4 4" />';
      }
      svg.innerHTML = paths;
    }

    async function simulateDagExecution() {
      const traceBox = document.getElementById('dag-trace-box');
      const traceOutput = document.getElementById('dag-trace-output');
      traceBox.style.display = 'block';
      traceOutput.textContent = '⚡ Running DAG Topological Simulation...';

      document.querySelectorAll('.dag-edge-path').forEach(function(edgeEl) {
        edgeEl.classList.remove('edge-active', 'edge-done');
      });
      document.querySelectorAll('.dag-node').forEach(function(nodeEl) {
        nodeEl.classList.remove('active-step', 'done-step');
      });

      try {
        const res = await fetch('/api/dag/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presetId: currentDagPreset })
        });
        const data = await res.json();
        if (data.success) {
          traceOutput.textContent = data.traceLogs.join('\\n');
          showToast('DAG Execution simulated: ' + data.stepsCompleted + ' nodes executed successfully!');

          const nodes = data.preset.nodes;
          for (let i = 0; i < nodes.length; i++) {
            const nodeId = nodes[i].id;
            const el = document.getElementById('node-' + nodeId);
            if (el) {
              setTimeout(() => {
                el.classList.add('active-step');
                document.querySelectorAll('.dag-edge-path[data-to="' + nodeId + '"]').forEach(function(edgeEl) {
                  edgeEl.classList.remove('edge-done');
                  edgeEl.classList.add('edge-active');
                });
                setTimeout(() => {
                  el.classList.remove('active-step');
                  el.classList.add('done-step');
                  document.querySelectorAll('.dag-edge-path[data-to="' + nodeId + '"]').forEach(function(edgeEl) {
                    edgeEl.classList.remove('edge-active');
                    edgeEl.classList.add('edge-done');
                  });
                }, 900);
              }, i * 350);
            }
          }
        }
      } catch (err) {
        traceOutput.textContent = 'Simulation failed: ' + err.message;
      }
    }

    // ==========================================
    // Cross-IDE Bridge Functions
    // ==========================================
    async function loadBridgeView() {
      const cardsEl = document.getElementById('bridge-platform-cards');
      const termEl = document.getElementById('bridge-terminal');
      if (!cardsEl) return;
      try {
        const res = await fetch('/api/bridge/status');
        const json = await res.json();
        if (!json.success || !json.report) {
          if (termEl) termEl.textContent = '// Failed to load bridge status: ' + (json.error || 'Unknown error');
          return;
        }
        const rep = json.report;
        if (termEl) termEl.textContent = JSON.stringify(rep, null, 2);

        const platforms = [
          { id: 'antigravity', name: 'Google Antigravity IDE', icon: '🌌', dir: '.agents/', file: rep.antigravity ? 'AGENTS.md' : 'Missing', status: rep.antigravity },
          { id: 'claude', name: 'Anthropic Claude Code', icon: '🤖', dir: '.claude/', file: rep.claude ? 'CLAUDE.md' : 'Missing', status: rep.claude },
          { id: 'cursor', name: 'Cursor AI IDE', icon: '⚡', dir: '.cursor/', file: rep.cursor ? '.cursorrules' : 'Missing', status: rep.cursor },
          { id: 'codex', name: 'OpenAI Codex IDE', icon: '🧠', dir: '.codex/', file: rep.codex ? 'CODEX.md' : 'Missing', status: rep.codex }
        ];

        cardsEl.innerHTML = platforms.map(function(p) {
          const color = p.status ? 'var(--success)' : 'var(--warning)';
          const badgeText = p.status ? 'SYNCHRONIZED' : 'UNINITIALIZED';
          const ruleStatus = (rep.rules && rep.rules[p.id]) ? '✓ Valid' : '— Missing';
          const symlinkStatus = (rep.symlinks && rep.symlinks[p.id]) ? '✓ Active' : '— Standard';

          return '<div class="panel-box" style="margin-bottom: 0; border-left: 3px solid ' + color + ';">' +
            '<div style="display: flex; justify-content: space-between; align-items: flex-start;">' +
              '<div>' +
                '<div style="font-weight: 700; color: #fff; font-size: 1rem; display: flex; align-items: center; gap: 8px;">' +
                  '<span>' + p.icon + '</span> <span>' + p.name + '</span>' +
                '</div>' +
                '<div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">Config: ' + p.file + ' | Base: ' + p.dir + '</div>' +
              '</div>' +
              '<span class="stat-chip" style="color: ' + color + '; border: 1px solid ' + color + '; font-size: 0.7rem;">' + badgeText + '</span>' +
            '</div>' +
            '<div style="display: flex; gap: 12px; margin-top: 14px; font-size: 0.8rem; color: var(--text-muted);">' +
              '<span>Rules: ' + ruleStatus + '</span>' +
              '<span>Symlinks: ' + symlinkStatus + '</span>' +
            '</div>' +
          '</div>';
        }).join('');
      } catch (err) {
        if (termEl) termEl.textContent = '// Bridge view load error: ' + err.message;
      }
    }

    async function syncBridgeFromUi() {
      const btn = document.getElementById('btn-sync-bridge');
      const select = document.getElementById('bridge-target-select');
      const term = document.getElementById('bridge-terminal');
      const target = select ? select.value : 'all';
      if (btn) { btn.disabled = true; btn.textContent = 'Syncing...'; }
      try {
        const res = await fetch('/api/bridge/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: target })
        });
        const json = await res.json();
        if (term) term.textContent = JSON.stringify(json, null, 2);
        showToast('Universal Bridge synchronized for target: ' + target);
        await loadBridgeView();
      } catch (err) {
        showToast('Sync error: ' + err.message);
        if (term) term.textContent = '// Sync error: ' + err.message;
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '⚡ Sync Universal Bridge'; }
      }
    }

    function downloadBridgeBundle() {
      window.open('/api/bridge/bundle', '_blank');
    }

    // ==========================================
    // Hybrid GraphRAG Search Functions
    // ==========================================
    function setGraphSearchPreset(q) {
      const input = document.getElementById('graph-search-input');
      if (input) {
        input.value = q;
        runGraphSearchFromUi();
      }
    }

    async function runGraphSearchFromUi() {
      const input = document.getElementById('graph-search-input');
      const select = document.getElementById('graph-topk-select');
      const container = document.getElementById('graph-results-container');
      const btn = document.getElementById('btn-graph-search');
      if (!input || !container) return;

      const query = input.value.trim();
      if (!query) {
        showToast('Please enter a search query');
        return;
      }

      const topK = select ? parseInt(select.value, 10) : 5;
      if (btn) { btn.disabled = true; btn.textContent = 'Searching...'; }
      container.innerHTML = '<div class="result-terminal">// Performing Hybrid BM25 + Vector + AST search...</div>';

      try {
        const res = await fetch('/api/graph/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query, topK: topK })
        });
        const json = await res.json();
        if (!json.success || !json.results) {
          container.innerHTML = '<div class="result-terminal">// No matches or error: ' + (json.error || 'Unknown error') + '</div>';
          return;
        }

        if (json.results.length === 0) {
          container.innerHTML = '<div class="result-terminal">// 0 matches found for "' + escapeHtml(query) + '". Try a different keyword or symbol.</div>';
          return;
        }

        const headerHtml = '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">' +
          '<span style="font-size: 0.85rem; color: var(--text-muted);">' +
            'Found <strong style="color: #fff;">' + json.count + '</strong> matches across <strong style="color: #fff;">' + (json.totalSymbolsIndexed || 249) + '</strong> indexed symbols in <strong style="color: var(--primary);">' + (json.searchTimeMs || '<1') + 'ms</strong>' +
          '</span>' +
          '<span class="stat-chip" style="color: var(--success); border: 1px solid var(--success);">HYBRID BM25+VECTOR ACTIVE</span>' +
        '</div>';

        const cardsHtml = json.results.map(function(r) {
          const bm25Percent = Math.min(100, Math.round((r.bm25Score || 0) * 100));
          const vecPercent = Math.min(100, Math.round((r.vectorScore || 0) * 100));
          const kindBadgeColor = r.kind === 'function' ? '#38bdf8' : r.kind === 'class' ? '#a855f7' : '#f59e0b';
          const astBadge = r.astBoosted ? '<span style="font-size: 0.7rem; background: rgba(16,185,129,0.15); color: #10b981; padding: 2px 6px; border-radius: 4px; border: 1px solid #10b981;">AST +20%</span>' : '';
          const snippetHtml = r.snippet ? ('<pre style="background: rgba(0,0,0,0.4); padding: 10px; border-radius: 6px; font-family: var(--font-mono); font-size: 0.76rem; color: #a5f3fc; margin-top: 12px; max-height: 120px; overflow-y: auto;">' + escapeHtml(r.snippet) + '</pre>') : '';

          return '<div class="panel-box" style="margin-bottom: 0; padding: 16px;">' +
            '<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">' +
              '<div>' +
                '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">' +
                  '<span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; font-weight: 600; text-transform: uppercase; background: rgba(255,255,255,0.08); color: ' + kindBadgeColor + ';">' + (r.kind || 'symbol') + '</span>' +
                  '<strong style="font-family: var(--font-mono); font-size: 1rem; color: #fff;">' + escapeHtml(r.symbolName) + '</strong>' +
                  '<span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">' + escapeHtml(r.file) + ':' + (r.startLine || 1) + '</span>' +
                  astBadge +
                '</div>' +
                '<div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 6px;">' + escapeHtml(r.description || ('Codebase symbol in ' + r.file)) + '</div>' +
              '</div>' +
              '<div style="text-align: right; min-width: 120px;">' +
                '<div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: var(--primary); font-variant-numeric: tabular-nums;">' + (r.score || 0).toFixed(3) + '</div>' +
                '<div style="font-size: 0.7rem; color: var(--text-muted);">Hybrid Score</div>' +
              '</div>' +
            '</div>' +
            '<div style="display: flex; gap: 16px; margin-top: 12px; font-size: 0.75rem; color: var(--text-muted);">' +
              '<div style="flex: 1;">' +
                '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
                  '<span>BM25 Lexical</span>' +
                  '<span style="font-family: var(--font-mono);">' + (r.bm25Score || 0).toFixed(2) + '</span>' +
                '</div>' +
                '<div style="height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">' +
                  '<div style="width: ' + bm25Percent + '%; height: 100%; background: #06b6d4;"></div>' +
                '</div>' +
              '</div>' +
              '<div style="flex: 1;">' +
                '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
                  '<span>TF-IDF Vector</span>' +
                  '<span style="font-family: var(--font-mono);">' + (r.vectorScore || 0).toFixed(2) + '</span>' +
                '</div>' +
                '<div style="height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">' +
                  '<div style="width: ' + vecPercent + '%; height: 100%; background: #a855f7;"></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            snippetHtml +
          '</div>';
        }).join('');

        container.innerHTML = headerHtml + cardsHtml;
      } catch (err) {
        container.innerHTML = '<div class="result-terminal">// Search error: ' + err.message + '</div>';
        showToast('Search error: ' + err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🔍 Search Graph'; }
      }
    }

    function escapeHtml(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ==========================================
    // Skill Synthesizer & Gate Functions
    // ==========================================
    async function synthesizeSkillFromUi() {
      const nameInput = document.getElementById('synth-name-input');
      const catSelect = document.getElementById('synth-cat-select');
      const destSelect = document.getElementById('synth-dest-select');
      const repoInput = document.getElementById('synth-repo-input');
      const dryRunCheckbox = document.getElementById('synth-dry-run');
      const btn = document.getElementById('btn-synthesize-skill');
      const term = document.getElementById('synth-output-terminal');
      if (!nameInput || !term) return;

      const name = nameInput.value.trim();
      if (!name) {
        showToast('Please enter a skill name');
        return;
      }

      if (btn) { btn.disabled = true; btn.textContent = 'Synthesizing...'; }
      term.textContent = '// Synthesizing skill ' + name + '...';

      try {
        const res = await fetch('/api/skill/learn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            category: catSelect ? catSelect.value : 'backend',
            dest: destSelect ? destSelect.value : 'project',
            fromRepo: repoInput ? repoInput.value.trim() : undefined,
            dryRun: dryRunCheckbox ? dryRunCheckbox.checked : false
          })
        });
        const json = await res.json();
        term.textContent = JSON.stringify(json, null, 2);
        if (json.success) {
          showToast('Skill ' + name + ' synthesized successfully!');
          await loadSkillsCatalog();
        } else {
          showToast('Synthesizer error: ' + (json.error || 'Failed'));
        }
      } catch (err) {
        term.textContent = '// Error: ' + err.message;
        showToast('Synthesizer error: ' + err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '⚡ Synthesize Skill'; }
      }
    }

    const GATE_PRESETS = {
      valid: 'export function calculateTax(amount, rate = 0.11) {\\n  if (typeof amount !== "number" || amount < 0) {\\n    throw new TypeError("Amount must be a non-negative number");\\n  }\\n  return Number((amount * rate).toFixed(2));\\n}',
      'catch-slop': 'function badWorker() {\\n  try {\\n    doRiskyThing();\\n  } catch {\\n    // silent catch violation of anti-slop\\n  }\\n}',
      'infinite-loop': 'function lockup() {\\n  while (true) {\\n    // will be killed by sandbox watchdog\\n  }\\n}',
      'syntax-error': 'const invalid = { missingClosingBrace:'
    };

    function setGatePreset(key) {
      const ta = document.getElementById('gate-code-input');
      if (ta && GATE_PRESETS[key]) {
        ta.value = GATE_PRESETS[key];
        verifyGateCandidateFromUi();
      }
    }

    async function verifyGateCandidateFromUi() {
      const codeInput = document.getElementById('gate-code-input');
      const langSelect = document.getElementById('gate-lang-select');
      const badge = document.getElementById('gate-status-badge');
      const term = document.getElementById('gate-output-terminal');
      const btn = document.getElementById('btn-verify-gate');
      if (!codeInput || !term) return;

      const code = codeInput.value;
      if (!code.trim()) {
        showToast('Please enter candidate code to verify');
        return;
      }

      const language = langSelect ? langSelect.value : 'javascript';
      if (btn) { btn.disabled = true; btn.textContent = 'Verifying...'; }
      term.textContent = '// Running candidate code through Pre-Disk Verification Gate...';

      try {
        const res = await fetch('/api/sandbox/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code, language: language })
        });
        const json = await res.json();
        term.textContent = JSON.stringify(json, null, 2);

        if (json.passed) {
          if (badge) {
            badge.textContent = 'Status: PASSED (Verified ' + (json.verificationTimeMs || 1) + 'ms)';
            badge.style.color = 'var(--success)';
          }
          showToast('Candidate passed Pre-Disk Verification Gate!');
        } else {
          if (badge) {
            badge.textContent = 'Status: REJECTED (' + (json.error || json.reason || 'Failed') + ')';
            badge.style.color = 'var(--danger)';
          }
          showToast('Candidate rejected by Verification Gate');
        }
      } catch (err) {
        term.textContent = '// Verification error: ' + err.message;
        if (badge) { badge.textContent = 'Status: ERROR'; badge.style.color = 'var(--danger)'; }
        showToast('Gate error: ' + err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🛡️ Verify Candidate'; }
      }
    }

    // ==========================================
    // Live Swarm Event Bus SSE Stream Functions
    // ==========================================
    let swarmEventSource = null;
    let swarmEventsList = [];
    let swarmFilter = 'all';
    let swarmStreamPaused = false;

    function initSwarmBusStream() {
      if (swarmEventSource) return;
      const logEl = document.getElementById('swarm-live-log');
      const statusEl = document.getElementById('swarm-bus-status');

      try {
        swarmEventSource = new EventSource('/api/swarm/stream');

        swarmEventSource.onopen = function() {
          if (statusEl) {
            statusEl.textContent = '● Connected (SSE)';
            statusEl.style.color = 'var(--success)';
            statusEl.style.borderColor = 'var(--success)';
          }
          if (logEl && swarmEventsList.length === 0) {
            logEl.innerHTML = '<div style="color: var(--success);">// Connected to live Swarm Event Bus SSE stream. Waiting for events...</div>';
          }
        };

        swarmEventSource.onmessage = function(e) {
          if (swarmStreamPaused) return;
          try {
            const data = JSON.parse(e.data);
            if (data.type === 'init') {
              if (Array.isArray(data.recentEvents)) {
                swarmEventsList = data.recentEvents.slice(-50);
                renderSwarmEvents();
              }
              return;
            }
            swarmEventsList.unshift(data);
            if (swarmEventsList.length > 100) swarmEventsList.pop();
            applyLiveSwarmTelemetry(data);
            renderSwarmEvents();
          } catch (_err) {
            void _err;
          }
        };

        swarmEventSource.onerror = function() {
          if (statusEl) {
            statusEl.textContent = '○ Reconnecting (SSE)';
            statusEl.style.color = 'var(--warning)';
            statusEl.style.borderColor = 'var(--warning)';
          }
        };
      } catch (err) {
        if (logEl) logEl.textContent = '// SSE connection error: ' + err.message;
      }
    }

    function toggleSwarmStream() {
      const btn = document.getElementById('btn-toggle-stream');
      swarmStreamPaused = !swarmStreamPaused;
      if (btn) {
        btn.textContent = swarmStreamPaused ? 'Resume Stream' : 'Pause Stream';
        btn.classList.toggle('btn-primary', swarmStreamPaused);
      }
      showToast(swarmStreamPaused ? 'Swarm stream paused' : 'Swarm stream resumed');
    }

    function clearSwarmStream() {
      swarmEventsList = [];
      renderSwarmEvents();
      showToast('Swarm event log cleared');
    }

    function filterSwarmEvents(type, btn) {
      swarmFilter = type;
      document.querySelectorAll('[data-swarm-filter]').forEach(function(b) { b.classList.remove('active'); });
      if (btn) btn.classList.add('active');
      renderSwarmEvents();
    }

    function applyLiveSwarmTelemetry(ev) {
      if (!ev || typeof ev !== 'object') return;
      if (ev.type === 'worker:dispatch' && ev.subagent) {
        setSubagentCardState(ev.subagent, 'ACTIVE');
      } else if (ev.type === 'worker:done' && ev.subagent) {
        setSubagentCardState(ev.subagent, 'VERIFIED');
      } else if (ev.type === 'swarm:start' && Array.isArray(ev.activeAgents)) {
        ev.activeAgents.forEach(function(id) { setSubagentCardState(id, 'QUEUED'); });
      } else if (ev.type === 'swarm:complete' && Array.isArray(ev.activeAgents)) {
        ev.activeAgents.forEach(function(id) { setSubagentCardState(id, 'VERIFIED'); });
      }
    }

    function formatSwarmEventSummary(ev) {
      if (!ev || typeof ev !== 'object') return '{}';
      if (ev.payload && ev.payload.message) return String(ev.payload.message);
      const summary = {};
      const keys = ['task', 'topology', 'domain', 'subagent', 'skill', 'assignedModel', 'anthropicModel', 'status', 'directive', 'message', 'reasoningProfile', 'enabled', 'totalWorkers'];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (ev[k] !== undefined) summary[k] = ev[k];
      }
      if (Object.keys(summary).length > 0) return JSON.stringify(summary);
      return JSON.stringify(ev.payload || {});
    }

    function renderSwarmEvents() {
      const logEl = document.getElementById('swarm-live-log');
      const countEl = document.getElementById('swarm-event-count');
      if (!logEl) return;

      const filtered = swarmEventsList.filter(function(ev) {
        if (swarmFilter === 'all') return true;
        if (swarmFilter === 'agent') return ev.type && (ev.type.startsWith('agent:') || ev.type.startsWith('swarm:') || ev.type.startsWith('worker:'));
        if (swarmFilter === 'tool') return ev.type && ev.type.startsWith('tool:');
        if (swarmFilter === 'memory') return ev.type && ev.type.startsWith('memory:');
        if (swarmFilter === 'broadcast') return ev.type === 'agent:broadcast';
        return true;
      });

      if (countEl) countEl.textContent = filtered.length + ' events captured';

      if (filtered.length === 0) {
        logEl.innerHTML = '<div style="color: var(--text-muted);">// No events match filter "' + swarmFilter + '"</div>';
        return;
      }

      logEl.innerHTML = filtered.map(function(ev) {
        const time = ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString();
        let badgeColor = 'var(--primary)';
        if (ev.type && (ev.type.startsWith('agent:') || ev.type.startsWith('swarm:') || ev.type.startsWith('worker:'))) badgeColor = '#a855f7';
        if (ev.type && ev.type.startsWith('tool:')) badgeColor = '#38bdf8';
        if (ev.type && ev.type.startsWith('memory:')) badgeColor = '#f59e0b';
        if (ev.type === 'agent:broadcast') badgeColor = '#ec4899';
        if ((ev.type && ev.type.includes('fail')) || (ev.type && ev.type.includes('error'))) badgeColor = 'var(--danger)';

        const payloadStr = formatSwarmEventSummary(ev);
        const sourceLabel = ev.subagent || ev.source || 'SWARM';
        const modelTag = ev.assignedModel
          ? '<span style="background: rgba(56,189,248,0.12); color: #38bdf8; border: 1px solid rgba(56,189,248,0.35); padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 600;">' + escapeHtml(ev.assignedModel) + (ev.anthropicModel ? ' | ' + escapeHtml(ev.anthropicModel) : '') + '</span>'
          : '';

        return '<div style="padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.04); display: flex; align-items: flex-start; gap: 10px;">' +
          '<span style="color: var(--text-muted); font-size: 0.72rem; min-width: 65px;">[' + time + ']</span>' +
          '<span style="background: rgba(255,255,255,0.06); color: ' + badgeColor + '; border: 1px solid ' + badgeColor + '; padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 600; text-transform: uppercase;">' + (ev.type || 'EVENT') + '</span>' +
          modelTag +
          '<span style="color: var(--text-muted); font-size: 0.75rem;">' + escapeHtml(sourceLabel) + '</span>' +
          '<div style="flex: 1; word-break: break-word;">' +
            '<span style="color: #fff;">' + escapeHtml(payloadStr) + '</span>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    async function broadcastSwarmFromUi() {
      const input = document.getElementById('swarm-broadcast-input');
      if (!input) return;
      const message = input.value.trim();
      if (!message) {
        showToast('Please enter a message to broadcast');
        return;
      }
      try {
        const res = await fetch('/api/swarm/broadcast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: message, source: 'STUDIO_COCKPIT' })
        });
        const json = await res.json();
        if (json.success) {
          input.value = '';
          showToast('Broadcast signal emitted across Swarm Bus!');
        }
      } catch (err) {
        showToast('Broadcast error: ' + err.message);
      }
    }

    async function runStackDetect(apply = false) {
      const dirInput = document.getElementById('detect-dir-input');
      const targetDir = dirInput ? dirInput.value.trim() : '';
      const stacksContainer = document.getElementById('detect-stacks-list');
      const rulesContainer = document.getElementById('detect-rules-list');
      const skillsContainer = document.getElementById('detect-skills-container');
      const stackCountEl = document.getElementById('detect-stack-count');
      const skillCountEl = document.getElementById('detect-skills-count');
      const applyBtn = document.getElementById('btn-detect-apply');

      if (!stacksContainer || !rulesContainer || !skillsContainer) return;

      stacksContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Inspecting workspace files...</div>';
      rulesContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Evaluating heuristic detection rules...</div>';
      skillsContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Synthesizing tailored skill bundle...</div>';

      try {
        const res = await fetch('/api/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetDir: targetDir || undefined, apply: apply })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        if (stackCountEl) stackCountEl.textContent = data.detectedStacks.length + ' Stacks';
        if (data.detectedStacks.length === 0) {
          stacksContainer.innerHTML = '<span class="pill-btn active">Generic Project</span>';
        } else {
          stacksContainer.innerHTML = data.detectedStacks.map(function(s) {
            return '<span style="padding: 4px 10px; background: rgba(56,189,248,0.15); color: #38bdf8; border: 1px solid rgba(56,189,248,0.3); border-radius: 6px; font-size: 0.82rem; font-weight: 600;">' + escapeHtml(s) + '</span>';
          }).join('');
        }

        if (data.matchedRules.length === 0) {
          rulesContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.82rem;">No package.json dependencies matched (standard universal rules applied).</div>';
        } else {
          rulesContainer.innerHTML = data.matchedRules.map(function(r) {
            return '<div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: rgba(255,255,255,0.03); border-radius: 6px; font-size: 0.8rem;">' +
              '<span style="font-family: var(--font-mono); color: var(--primary);">' + escapeHtml(r.source) + '</span>' +
              '<span style="color: var(--text-muted); font-size: 0.75rem;">' + escapeHtml(r.skills.join(', ')) + '</span>' +
            '</div>';
          }).join('');
        }

        if (skillCountEl) skillCountEl.textContent = data.recommendedSkills.length + ' Skills';
        skillsContainer.innerHTML = data.recommendedSkills.map(function(s) {
          return '<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); border-radius: 6px;">' +
            '<div style="display: flex; align-items: center; gap: 8px;">' +
              '<span style="color: #4ade80;">✅</span>' +
              '<strong style="font-family: var(--font-mono); font-size: 0.85rem; color: #fff;">' + escapeHtml(s) + '</strong>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.72rem;" data-skill="' + escapeHtml(s) + '" onclick="openSkillModal(this.getAttribute(&quot;data-skill&quot;))">View Details</button>' +
          '</div>';
        }).join('');

        if (applyBtn) {
          applyBtn.style.display = 'inline-flex';
        }

        if (apply && data.installation) {
          showToast('Successfully installed ' + data.installation.installedCount + ' skills to .agents/skills/!');
        } else {
          showToast('Detected ' + data.detectedStacks.length + ' stacks & ' + data.recommendedSkills.length + ' recommended skills!');
        }
      } catch (err) {
        showToast('Detection error: ' + err.message);
        stacksContainer.innerHTML = '<div style="color: #ef4444; font-size: 0.85rem;">Error: ' + escapeHtml(err.message) + '</div>';
      }
    }

    loadData();
  </script>
</body>
</html>`;
}
