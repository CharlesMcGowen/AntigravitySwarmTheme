import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const result = await esbuild.build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'esm',
});

const js = result.outputFiles[0].text;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Plasma Swarm Globe</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--color-background-primary, #030712);
      color: var(--color-text-primary, #e0f2fe);
      font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 12px 14px;
      gap: 10px;
      min-height: 100vh;
    }
    .hud {
      width: 100%;
      max-width: 680px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid var(--color-border-primary, rgba(56, 189, 248, 0.25));
    }
    .hud-left { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    #swarm-title { font-size: 13px; font-weight: 600; color: #e0f2fe; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #swarm-meta { font-size: 11px; color: #7dd3fc; opacity: 0.85; }
    .hud-right { display: flex; align-items: center; gap: 6px; }
    select, button {
      background: #0f172a;
      color: #e0f2fe;
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 11px;
      cursor: pointer;
    }
    select { max-width: 170px; }
    button:hover { border-color: #38bdf8; }
    canvas {
      display: block;
      width: 100%;
      max-width: 620px;
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      box-shadow: 0 0 42px rgba(14, 165, 233, 0.28);
    }
  </style>
</head>
<body>
  <div class="hud">
    <div class="hud-left">
      <div id="swarm-title">Plasma Swarm Globe</div>
      <div id="swarm-meta">Initializing...</div>
    </div>
    <div class="hud-right">
      <select id="swarm-select" title="Select swarm"></select>
      <button id="refresh-btn" type="button">Refresh</button>
    </div>
  </div>
  <canvas id="globe" width="680" height="680"></canvas>
  <script type="module">${js}</script>
</body>
</html>`;

const outPath = path.resolve('..', 'app.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Built', outPath, `(${html.length} bytes)`);
