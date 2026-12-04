import { mkRng } from './prng.js';

function ringedPlanet(ctx, s, t) {
  const r = s.radius;
  const g = ctx.createRadialGradient(-r*0.3, -r*0.3, r*0.1, 0, 0, r);
  g.addColorStop(0, '#e8b26a');
  g.addColorStop(0.6, s.color);
  g.addColorStop(1, '#3a2410');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2); ctx.fill();
  // bands
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.25;
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 ? '#5c3a18' : '#d9a05a';
    ctx.fillRect(-r, i*r*0.22 + Math.sin(t*0.4+i)*2, r*2, r*0.12);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  // rings
  ctx.save();
  ctx.rotate(-0.35);
  ctx.strokeStyle = 'rgba(210,180,140,0.8)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r*1.5 + i*7, r*0.45 + i*2, 0, 0, Math.PI*2);
    ctx.lineWidth = 3 - i*0.6;
    ctx.stroke();
  }
  ctx.restore();
}

function crateredPlanet(ctx, s, seed, t) {
  const r = s.radius;
  const rng = mkRng(seed);
  const g = ctx.createRadialGradient(-r*0.35, -r*0.35, r*0.1, 0, 0, r);
  g.addColorStop(0, '#b08a7a');
  g.addColorStop(1, '#3d2a24');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = rng()*Math.PI*2, d = rng()*r*0.75, cr = 2 + rng()*r*0.16;
    ctx.beginPath();
    ctx.arc(Math.cos(a)*d, Math.sin(a)*d, cr, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(30,18,14,0.55)';
    ctx.fill();
  }
  if (s.moon) {
    const ma = t * 0.25;
    const mx = Math.cos(ma) * (r + 34), my = Math.sin(ma) * (r + 34) * 0.35;
    ctx.beginPath();
    ctx.arc(mx, my - 12, 7, 0, Math.PI*2);
    ctx.fillStyle = '#9a9a9a';
    ctx.fill();
  }
}

function station(ctx, s, t) {
  const r = s.radius;
  ctx.save();
  ctx.rotate(t * 0.3);
  ctx.strokeStyle = s.color;
  ctx.lineWidth = 4;
  // cross struts
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(r*0.3, 0); ctx.lineTo(r*1.6, 0);
    ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.arc(r*1.6, 0, 5, 0, Math.PI*2);
    ctx.fillStyle = '#b0d4e2'; ctx.fill();
    ctx.restore();
  }
  // hub
  ctx.beginPath(); ctx.arc(0, 0, r*0.55, 0, Math.PI*2);
  ctx.fillStyle = '#3a5468'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r*0.28, 0, Math.PI*2);
  ctx.fillStyle = (Math.sin(t*3) > 0) ? '#ffd34d' : '#554';
  ctx.fill();
  ctx.restore();
  // derelict flicker
  if (Math.sin(t * 1.7) > 0.6) {
    ctx.fillStyle = 'rgba(255,80,60,0.15)';
    ctx.beginPath(); ctx.arc(0, 0, r*2.2, 0, Math.PI*2); ctx.fill();
  }
}

function volcanicPlanet(ctx, s, t) {
  const r = s.radius;
  const g = ctx.createRadialGradient(0, 0, r*0.2, 0, 0, r);
  g.addColorStop(0, '#7a2010');
  g.addColorStop(1, '#2a0c06');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2); ctx.fill();
  // lava fissures
  ctx.strokeStyle = `rgba(255,${110 + Math.sin(t*2)*60|0},30,0.9)`;
  ctx.lineWidth = 2.5;
  [[-0.3,-0.4,0.3,0.5],[0.2,-0.5,0.5,0.2],[-0.5,0.2,0.1,0.45]].forEach(f => {
    ctx.beginPath();
    ctx.moveTo(f[0]*r, f[1]*r);
    ctx.quadraticCurveTo(0, 0, f[2]*r, f[3]*r);
    ctx.stroke();
  });
}

function icePlanet(ctx, s) {
  const r = s.radius;
  const g = ctx.createRadialGradient(-r*0.3, -r*0.3, r*0.1, 0, 0, r);
  g.addColorStop(0, '#e8f6ff');
  g.addColorStop(1, '#6a92c4');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-r, -r*0.5 + i*r*0.35);
    ctx.lineTo(r, -r*0.5 + i*r*0.35 + 6);
    ctx.stroke();
  }
}

function relicSite(ctx, s, t) {
  const r = s.radius;
  // pyramid
  ctx.save();
  ctx.rotate(Math.sin(t*0.5)*0.05);
  const pulse = 0.5 + 0.5*Math.sin(t*1.5);
  ctx.fillStyle = '#2a1f45';
  ctx.strokeStyle = `rgba(155,127,212,${0.4 + pulse*0.6})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -r*1.1); ctx.lineTo(r*0.8, r*0.5); ctx.lineTo(-r*0.8, r*0.5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // glowing core
  ctx.beginPath();
  ctx.arc(0, -r*0.15, 6 + pulse*4, 0, Math.PI*2);
  ctx.fillStyle = `rgba(210,180,255,${0.5+pulse*0.5})`;
  ctx.fill();
  // halo rings
  ctx.strokeStyle = `rgba(155,127,212,${0.15 + pulse*0.2})`;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r*1.2*i*0.9, r*0.4*i*0.9, t*0.2*i, 0, Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSite(ctx, s, idx, t) {
  ctx.save();
  ctx.translate(s.x, s.y);
  switch (s.type) {
    case 'ringed':   ringedPlanet(ctx, s, t); break;
    case 'cratered': crateredPlanet(ctx, s, idx*77+3, t); break;
    case 'station':  station(ctx, s, t); break;
    case 'volcanic': volcanicPlanet(ctx, s, t); break;
    case 'ice':      icePlanet(ctx, s); break;
    case 'relic':    relicSite(ctx, s, t); break;
  }
  // scanned marker
  if (s.scanned) {
    ctx.strokeStyle = 'rgba(110,230,140,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, s.radius + 18, 0, Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}
