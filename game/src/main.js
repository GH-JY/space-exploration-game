import { newGame, updateGame } from './game.js';
import { buildStars, drawBackground } from './render.js';
import { drawSite } from './sites.js';
import { drawShip } from './ship.js';
import { drawHUD } from './hud.js';
import { InputState } from './input.js';
import { Particles } from './particles.js';

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');          // 'start' | 'play' | 'end' | null
const seed = Number(params.get('seed')) || 1;

let state = newGame(seed);
const stars = buildStars(seed);
const particles = new Particles();
const input = new InputState(canvas);

// ── shot modes: build a synthetic state, draw once, freeze ──────────
function setupShot(mode) {
  if (mode === 'start') return;               // fresh state, start screen shows

  if (mode === 'play') {
    // simulate ~30s of play: ship moved, some sites scanned, resources lowish
    state = { ...state, phase: 'play' };
    const sites = state.sites.map((s, i) => ({ ...s, scanned: i < 3 }));
    const log = sites.slice(0, 3).map(s => ({ name: s.name, finding: s.finding, fresh: false }));
    const ship = { ...state.ship, x: sites[3].x - 120, y: sites[3].y + 60, angle: 0.4, thrusting: true };
    state = {
      ...state, sites, log, ship,
      fuel: 54, oxygen: 41, cargo: 0,
      camX: ship.x - 640, camY: ship.y - 360,
      nearSite: sites[3], scanProgress: 0.45,
    };
    return;
  }

  if (mode === 'end') {
    state = {
      ...state, phase: 'end', win: true,
      fuel: 23, oxygen: 31, cargo: 1,
      sites: state.sites.map(s => ({ ...s, scanned: true })),
      log: state.sites.map(s => ({ name: s.name, finding: s.finding, fresh: false })),
    };
  }
}

function render(t) {
  drawBackground(ctx, stars, state.camX, state.camY);

  ctx.save();
  ctx.translate(-state.camX, -state.camY);

  // sites: skip offscreen, draw with index for seeded variety
  state.sites.forEach((s, idx) => {
    if (s.x + 200 < state.camX || s.x - 200 > state.camX + 1280) return;
    if (s.y + 200 < state.camY || s.y - 200 > state.camY + 720) return;
    drawSite(ctx, s, idx, t);
  });

  particles.draw(ctx, state.camX, state.camY);
  drawShip(ctx, state.ship, t);

  ctx.restore();
  drawHUD(ctx, state);
}

// ── main loop ───────────────────────────────────────────────────────
let last = performance.now();
let running = true;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const prev = state;
  state = updateGame(state, input, dt);

  // exhaust particles while thrusting
  if (state.ship.thrusting && state.phase === 'play') {
    const back = state.ship.angle + Math.PI;
    for (let i = 0; i < 2; i++) {
      particles.spawn(
        state.ship.x + Math.cos(back) * 16,
        state.ship.y + Math.sin(back) * 16,
        Math.cos(back) * (60 + Math.random() * 40) + state.ship.vx * 0.3,
        Math.sin(back) * (60 + Math.random() * 40) + state.ship.vy * 0.3,
        0.5
      );
    }
  }
  particles.update(dt);

  // ship died → game.js returns phase 'end' but keeps ship frozen
  render(state.t);
  requestAnimationFrame(frame);
}

if (shotMode) {
  setupShot(shotMode);
  // warm up: render several frames so animated art settles, then freeze
  let warm = 0;
  (function settle() {
    state = { ...state, t: state.t + 1 / 60 };
    render(state.t);
    if (++warm < 60) { requestAnimationFrame(settle); }
    // after 60 frames: static, loop stopped
  })();
} else {
  requestAnimationFrame(frame);
}
