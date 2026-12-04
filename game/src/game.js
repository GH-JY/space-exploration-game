import { placeSites } from './world.js';

const W = 1280, H = 720;
const WORLD = 3200;
const SCAN_RANGE = 90;
const SCAN_TIME  = 2.2;

export function newGame(seed) {
  return {
    seed,
    phase: 'start',
    win: false,
    lose: null,
    ship: {
      x: WORLD / 2, y: WORLD / 2,
      vx: 0, vy: 0,
      angle: 0,
      thrusting: false,
      scanning: false,
    },
    fuel:   100,
    oxygen: 100,
    cargo:  0,
    camX:   WORLD / 2 - W / 2,
    camY:   WORLD / 2 - H / 2,
    sites:  placeSites(seed),
    log:    [],
    nearSite:     null,
    scanProgress: 0,
    t: 0,
  };
}

export function updateGame(state, input, dt) {
  if (state.phase === 'start') {
    if (input.confirming) return { ...state, phase: 'play' };
    return state;
  }
  if (state.phase === 'end') {
    if (input.confirming) return newGame(state.seed);
    return state;
  }

  // ── copy mutable parts ──────────────────────────────────────────
  let { ship, fuel, oxygen, cargo, sites, log, scanProgress, t } = state;
  ship = { ...ship };
  sites = sites.map(s => ({ ...s }));
  log = [...log];

  t += dt;

  // ── ship physics ────────────────────────────────────────────────
  const TX = input.thrustX, TY = input.thrustY;
  const thrusting = TX !== 0 || TY !== 0;
  const ACCEL = 95, DRAG = 0.985, VMAX = 320;

  ship.vx = Math.min(VMAX, Math.max(-VMAX, ship.vx + TX * ACCEL * dt));
  ship.vy = Math.min(VMAX, Math.max(-VMAX, ship.vy + TY * ACCEL * dt));
  ship.vx *= DRAG;
  ship.vy *= DRAG;

  // point toward mouse (in world coords)
  const mx = state.camX + input.mouse.x;
  const my = state.camY + input.mouse.y;
  ship.angle = Math.atan2(my - ship.y, mx - ship.x);

  ship.x = Math.max(50, Math.min(WORLD - 50, ship.x + ship.vx * dt));
  ship.y = Math.max(50, Math.min(WORLD - 50, ship.y + ship.vy * dt));
  ship.thrusting = thrusting;
  ship.scanning = input.scanning;

  // ── camera ──────────────────────────────────────────────────────
  const tcx = ship.x - W / 2;
  const tcy = ship.y - H / 2;
  const lerp = 1 - Math.pow(0.04, dt);
  let camX = state.camX + (tcx - state.camX) * lerp;
  let camY = state.camY + (tcy - state.camY) * lerp;
  camX = Math.max(0, Math.min(WORLD - W, camX));
  camY = Math.max(0, Math.min(WORLD - H, camY));

  // ── resources ───────────────────────────────────────────────────
  fuel   = Math.max(0, fuel   - dt * 1.1);
  oxygen = Math.max(0, oxygen - dt * 0.85);

  // ── nearest site ────────────────────────────────────────────────
  let nearSite = null, nearDist = Infinity;
  sites.forEach(s => {
    const d = Math.hypot(ship.x - s.x, ship.y - s.y);
    if (d < nearDist) { nearDist = d; nearSite = s; }
  });
  if (nearDist > SCAN_RANGE + nearSite.radius) nearSite = null;

  // ── scanning ────────────────────────────────────────────────────
  if (nearSite && !nearSite.scanned && input.scanning) {
    scanProgress = Math.min(1, scanProgress + dt / SCAN_TIME);
    if (scanProgress >= 1) {
      const idx = sites.findIndex(s => s.id === nearSite.id);
      sites[idx] = { ...sites[idx], scanned: true, scanProgress: 1 };
      nearSite = sites[idx];
      log = [{ name: nearSite.name, finding: nearSite.finding, fresh: true }, ...log];
      if (nearSite.id === 'nexus') cargo += 1;
      scanProgress = 0;
      // unfresh old entries
      log = log.map((e, i) => i === 0 ? e : { ...e, fresh: false });
    }
  } else if (!input.scanning) {
    scanProgress = Math.max(0, scanProgress - dt * 1.5);
  }

  // ── win / lose ──────────────────────────────────────────────────
  const relicDone = sites.find(s => s.id === 'nexus')?.scanned;
  const allDone   = sites.every(s => s.scanned);
  let phase = state.phase, win = false, lose = null;

  if (fuel <= 0)   { phase = 'end'; lose = 'fuel'; }
  else if (oxygen <= 0) { phase = 'end'; lose = 'oxygen'; }
  else if (relicDone && allDone) { phase = 'end'; win = true; }

  return {
    ...state,
    ship, fuel, oxygen, cargo, sites, log,
    nearSite, scanProgress, t,
    camX, camY, phase, win, lose,
  };
}
