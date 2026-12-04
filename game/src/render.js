import { mkRng } from './prng.js';

export function buildStars(seed) {
  const rng = mkRng(seed + 7);
  const W = 3200, H = 3200;
  const layers = [[], []];
  for (let i = 0; i < 420; i++) {
    layers[0].push({ x: rng()*W, y: rng()*H, r: 0.6 + rng()*0.8, a: 0.4+rng()*0.5 });
  }
  for (let i = 0; i < 180; i++) {
    layers[1].push({ x: rng()*W, y: rng()*H, r: 1.0 + rng()*1.2, a: 0.6+rng()*0.4 });
  }
  return layers;
}

function drawNebula(ctx, cx, cy) {
  const blobs = [
    { ox: 0.18, oy: 0.22, rx: 420, ry: 300, c: 'rgba(60,20,100,' },
    { ox: 0.75, oy: 0.55, rx: 360, ry: 260, c: 'rgba(20,50,90,' },
    { ox: 0.45, oy: 0.80, rx: 500, ry: 220, c: 'rgba(80,15,60,' },
  ];
  blobs.forEach(b => {
    const gx = b.ox * 1280 - cx * 0.03;
    const gy = b.oy * 720  - cy * 0.03;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(b.rx, b.ry));
    g.addColorStop(0,   b.c + '0.18)');
    g.addColorStop(0.5, b.c + '0.07)');
    g.addColorStop(1,   b.c + '0)');
    ctx.save();
    ctx.scale(b.rx / Math.max(b.rx, b.ry), b.ry / Math.max(b.rx, b.ry));
    ctx.fillStyle = g;
    ctx.fillRect(-2000, -2000, 10000, 10000);
    ctx.restore();
  });
}

export function drawBackground(ctx, stars, camX, camY) {
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, 1280, 720);
  drawNebula(ctx, camX, camY);
  const speeds = [0.15, 0.35];
  stars.forEach((layer, li) => {
    const sp = speeds[li];
    layer.forEach(s => {
      const sx = ((s.x - camX * sp) % 1280 + 1280) % 1280;
      const sy = ((s.y - camY * sp) % 720  + 720)  % 720;
      ctx.globalAlpha = s.a;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
  });
  ctx.globalAlpha = 1;
}
