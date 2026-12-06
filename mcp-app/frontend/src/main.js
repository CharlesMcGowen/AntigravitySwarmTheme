import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Plasma Swarm Globe', version: '1.0.0' }, {});

const canvas = document.getElementById('globe');
const ctx = canvas.getContext('2d');
const titleEl = document.getElementById('swarm-title');
const metaEl = document.getElementById('swarm-meta');
const selectEl = document.getElementById('swarm-select');
const refreshBtn = document.getElementById('refresh-btn');

let state = {
  title: 'Plasma Swarm Globe',
  swarmId: 'demo',
  swarms: [],
  members: [
    { name: 'coordinator', role: 'coordinator', status: 'working', task: 'Orchestrating swarm' },
    { name: 'forgejo-sync', role: 'worker', status: 'working', task: 'Syncing branches' },
    { name: 'shared-cash-sim', role: 'worker', status: 'working', task: 'Running replay' },
    { name: 'verifier', role: 'worker', status: 'waiting', task: 'Checking invariants' },
  ],
  links: [
    { from: 'coordinator', to: 'forgejo-sync', seq: 1 },
    { from: 'coordinator', to: 'shared-cash-sim', seq: 2 },
    { from: 'forgejo-sync', to: 'verifier', seq: 3 },
  ],
  selectedMember: null,
};

function applyData(data) {
  if (!data || typeof data !== 'object') return;
  if (data.title) state.title = data.title;
  if (data.swarmId) state.swarmId = data.swarmId;
  if (Array.isArray(data.members) && data.members.length > 0) {
    state.members = data.members;
  }
  if (Array.isArray(data.links)) {
    state.links = data.links;
  }
  if (Array.isArray(data.swarms)) {
    state.swarms = data.swarms;
    selectEl.innerHTML = '';
    for (const s of data.swarms) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.title || s.id;
      if (s.id === state.swarmId) opt.selected = true;
      selectEl.appendChild(opt);
    }
  }
  titleEl.textContent = state.title;
  const activeCount = state.members.filter((m) => m.status === 'working').length;
  metaEl.textContent = `${state.members.length} sprites · ${activeCount} active · ${state.links.length} arcs`;
}

app.ontoolinput = () => {
  metaEl.textContent = 'Connecting to plasma streams...';
};

app.ontoolresult = (result) => {
  if (result?.structuredContent) {
    applyData(result.structuredContent);
  }
};

app.onhostcontextchanged = (ctxInfo) => {
  if (ctxInfo?.theme) applyDocumentTheme(ctxInfo.theme);
  if (ctxInfo?.styles?.variables) applyHostStyleVariables(ctxInfo.styles.variables);
};

refreshBtn.addEventListener('click', async () => {
  try {
    refreshBtn.disabled = true;
    const res = await app.callServerTool({
      name: 'refresh_swarm_globe',
      arguments: { swarm_id: selectEl.value || '' },
    });
    if (res?.structuredContent) applyData(res.structuredContent);
  } catch (err) {
    metaEl.textContent = `Refresh failed: ${err?.message || err}`;
  } finally {
    refreshBtn.disabled = false;
  }
});

selectEl.addEventListener('change', async () => {
  try {
    const res = await app.callServerTool({
      name: 'refresh_swarm_globe',
      arguments: { swarm_id: selectEl.value },
    });
    if (res?.structuredContent) applyData(res.structuredContent);
  } catch (_) {}
});

async function init() {
  await app.connect();
  const hostCtx = app.getHostContext();
  if (hostCtx?.theme) applyDocumentTheme(hostCtx.theme);
  if (hostCtx?.styles?.variables) applyHostStyleVariables(hostCtx.styles.variables);
  // Poll gently every 5s when open
  setInterval(async () => {
    try {
      const res = await app.callServerTool({
        name: 'refresh_swarm_globe',
        arguments: { swarm_id: selectEl.value || '' },
      });
      if (res?.structuredContent) applyData(res.structuredContent);
    } catch (_) {}
  }, 5000);
}

init().catch(() => {});

// --- Plasma Globe & Cuttlefish Swarm Canvas Renderer ---
const W = canvas.width;
const H = canvas.height;
const CX = W / 2;
const CY = H / 2;
const R = W * 0.46;

const streams = Array.from({ length: 14 }, (_, i) => ({
  baseAngle: (i / 14) * Math.PI * 2,
  speed: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 5) * 0.07),
  phase: i * 0.9,
  width: 1.8 + (i % 3) * 1.2,
  hue: i % 3 === 0 ? '#7dd3fc' : i % 3 === 1 ? '#22d3ee' : '#38bdf8',
}));

function drawCuttlefish(x, y, heading, scale, t, idx, member) {
  const isWorking = member.status === 'working';
  const isKilled = member.status === 'killed';
  const alpha = isKilled ? 0.35 : 1.0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI / 2);
  ctx.scale(scale, scale);

  ctx.shadowColor = isWorking ? '#38bdf8' : '#0ea5e9';
  ctx.shadowBlur = isWorking ? 20 : 10;

  // Undulating fin skirts
  const finSpeed = isWorking ? 8 : 4;
  const finWave = Math.sin(t * finSpeed + idx) * 4.5;
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.bezierCurveTo(-32, -4 + finWave, -30, 14 - finWave, -17, 20);
  ctx.moveTo(18, -10);
  ctx.bezierCurveTo(32, -4 - finWave, 30, 14 + finWave, 17, 20);
  ctx.strokeStyle = isWorking ? 'rgba(165, 243, 252, 0.95)' : 'rgba(125, 211, 252, 0.65)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Mantle
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(18, -18, 24, 2, 18, 20);
  ctx.bezierCurveTo(14, 30, 8, 36, 0, 38);
  ctx.bezierCurveTo(-8, 36, -14, 30, -18, 20);
  ctx.bezierCurveTo(-24, 2, -18, -18, 0, -28);
  ctx.fillStyle = member.role === 'coordinator' ? '#1d4ed8' : isWorking ? '#0284c7' : '#075985';
  ctx.fill();
  ctx.strokeStyle = isWorking ? '#bae6fd' : '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rippling chromatophore bands
  for (let b = 0; b < 4; b++) {
    const py = -14 + b * 9;
    const pulseSpeed = isWorking ? 7 : 3;
    const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * pulseSpeed - b * 0.8 + idx));
    ctx.beginPath();
    ctx.moveTo(-12, py);
    ctx.quadraticCurveTo(0, py + 5, 12, py);
    ctx.strokeStyle =
      member.role === 'coordinator'
        ? `rgba(254, 240, 138, ${pulse.toFixed(2)})`
        : `rgba(224, 255, 255, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Tentacles
  for (let k = -1; k <= 1; k++) {
    const wag = Math.sin(t * 7 + k + idx) * 5;
    ctx.beginPath();
    ctx.moveTo(k * 6, 36);
    ctx.quadraticCurveTo(k * 10 + wag, 48, k * 14 - wag * 0.6, 56);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Eyes
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-8, 24, 3, 0, Math.PI * 2);
  ctx.arc(8, 24, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Upright name badge
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = member.name;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x - tw / 2 - 7, y + 36, tw + 14, 20, 6);
  ctx.fill();
  ctx.strokeStyle = isWorking ? 'rgba(56, 189, 248, 0.75)' : 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = isWorking ? '#e0f2fe' : '#94a3b8';
  ctx.fillText(label, x, y + 50);
  ctx.restore();
}

function render(now) {
  const t = now * 0.001;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.clip();

  // Deep plasma globe backdrop
  const bg = ctx.createRadialGradient(CX, CY, 16, CX, CY, R);
  bg.addColorStop(0, '#0b2a52');
  bg.addColorStop(0.65, '#051226');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Swirling flashing blue plasma streams
  streams.forEach((s) => {
    const flash = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.2 + s.phase), 2);
    ctx.save();
    ctx.strokeStyle = s.hue;
    ctx.globalAlpha = flash;
    ctx.lineWidth = s.width;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    const steps = 16;
    for (let step = 1; step <= steps; step++) {
      const frac = step / steps;
      const swirl =
        s.baseAngle +
        t * s.speed +
        frac * 1.35 +
        Math.sin(t * 3 + frac * 6 + s.phase) * 0.22;
      const dist = frac * R;
      ctx.lineTo(CX + Math.cos(swirl) * dist, CY + Math.sin(swirl) * dist);
    }
    ctx.stroke();
    ctx.restore();
  });

  // Central plasma electrode
  const coreR = 22 + Math.sin(t * 4) * 3.5;
  const coreGrad = ctx.createRadialGradient(CX, CY, 2, CX, CY, coreR * 2.4);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(0.35, '#38bdf8');
  coreGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(CX, CY, coreR * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Compute positions for each swarm member cuttlefish
  const positions = new Map();
  const count = Math.max(state.members.length, 1);
  state.members.forEach((m, i) => {
    if (m.role === 'coordinator') {
      const x = CX + Math.sin(t * 1.4) * 14;
      const y = CY + Math.cos(t * 1.1) * 14;
      positions.set(m.name, { x, y, heading: Math.sin(t * 0.8) * 0.4 - Math.PI / 2, m, i });
      return;
    }
    const ring = i % 2 === 0 ? R * 0.46 : R * 0.7;
    const speed = m.status === 'working' ? 0.34 : 0.14;
    const angle = (i / count) * Math.PI * 2 + t * speed * (i % 2 === 0 ? 1 : -1);
    const bob = Math.sin(t * 2 + i * 1.3) * 14;
    const r = ring + bob;
    const x = CX + Math.cos(angle) * r;
    const y = CY + Math.sin(angle) * r;
    const heading = angle + (i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
    positions.set(m.name, { x, y, heading, m, i });
  });

  // Flashing plasma mention arcs between cuttlefish
  state.links.forEach((lnk, idx) => {
    const a = positions.get(lnk.from);
    const b = positions.get(lnk.to);
    if (!a || !b) return;
    const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.5 - idx * 0.9), 2);
    ctx.save();
    ctx.strokeStyle = `rgba(125, 211, 252, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -t * 42;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    const mx = (a.x + b.x) / 2 + Math.sin(t * 2 + idx) * 18;
    const my = (a.y + b.y) / 2 + Math.cos(t * 2 + idx) * 18;
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    ctx.restore();
  });

  // Draw cuttlefish sprites
  positions.forEach(({ x, y, heading, m, i }) => {
    const sc = m.role === 'coordinator' ? 0.85 : 0.72;
    drawCuttlefish(x, y, heading, sc, t, i, m);
  });

  ctx.restore();

  // Glass globe rim & highlight
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(CX, CY, R - 22, Math.PI * 1.12, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(224, 255, 255, 0.28)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
