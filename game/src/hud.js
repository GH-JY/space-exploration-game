export function drawHUD(ctx, state) {
  const { fuel, oxygen, cargo, log, nearSite, scanProgress, phase, win, lose } = state;
  const W = 1280, H = 720;

  // ── bars top-left ───────────────────────────────────────────────
  const barW = 160, barH = 12, bx = 18, by1 = 18, by2 = 38;

  function bar(x, y, val, max, full, empty, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, y, barW, barH);
    const pct = Math.max(0, val / max);
    const grad = ctx.createLinearGradient(x, y, x + barW, y);
    grad.addColorStop(0, full);
    grad.addColorStop(1, empty);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, barW * pct, barH);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, barW, barH);
    ctx.fillStyle = pct < 0.25 ? '#ff4444' : '#ccddee';
    ctx.font = '11px monospace';
    ctx.fillText(label + ': ' + Math.ceil(pct * 100) + '%', x + barW + 8, y + 10);
  }

  bar(bx, by1, fuel,   100, '#50c8f0', '#105070', 'FUEL');
  bar(bx, by2, oxygen, 100, '#6de87a', '#1a5a22', 'O2  ');

  // cargo count
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CARGO: ' + cargo, bx, 70);

  // ── discovery log ───────────────────────────────────────────────
  // Two lines per entry: site name, then its finding as a dimmer subtitle.
  const logX = W - 280, logY = 18, logW = 262, entryH = 30;
  const visEntries = log.slice(0, 6);
  const logH = 24 + visEntries.length * entryH;

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(logX, logY, logW, Math.max(logH, 32));
  ctx.fillStyle = 'rgba(100,180,255,0.9)';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('DISCOVERY LOG', logX + 8, logY + 16);

  if (visEntries.length === 0) {
    ctx.fillStyle = '#667788';
    ctx.font = '11px monospace';
    ctx.fillText('— no entries yet —', logX + 8, logY + 32);
  } else {
    visEntries.forEach((e, i) => {
      const ey = logY + 24 + i * entryH;
      ctx.fillStyle = e.fresh ? '#a0ffb0' : '#8aaabb';
      ctx.font = '11px monospace';
      ctx.fillText('▸ ' + e.name, logX + 8, ey);
      ctx.fillStyle = e.fresh ? '#60c880' : '#5a7a8a';
      ctx.font = '10px monospace';
      const sub = e.finding.length > 40 ? e.finding.slice(0, 39) + '…' : e.finding;
      ctx.fillText('  ' + sub, logX + 8, ey + 13);
    });
  }

  // ── near-site prompt ────────────────────────────────────────────
  if (nearSite && !nearSite.scanned && phase === 'play') {
    const msg = '[E / SPACE] Scan: ' + nearSite.name;
    ctx.font = '14px monospace';
    const tw = ctx.measureText(msg).width;
    const px = (W - tw) / 2, py = H - 44;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(px - 8, py - 16, tw + 16, 24);
    ctx.fillStyle = '#80f0d0';
    ctx.fillText(msg, px, py);
    if (scanProgress > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(px - 8, py + 4, tw + 16, 8);
      ctx.fillStyle = '#50e0b0';
      ctx.fillRect(px - 8, py + 4, (tw + 16) * scanProgress, 8);
    }
  }

  // ── start screen ────────────────────────────────────────────────
  if (phase === 'start') {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(290, 160, 700, 320);
    ctx.fillStyle = '#a0d8ff';
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE SURVEYOR', W / 2, 230);
    ctx.fillStyle = '#8aaabb';
    ctx.font = '16px monospace';
    ctx.fillText('Chart six sites. Recover the Ancient Relic.', W / 2, 272);
    ctx.fillText('WASD / Arrows — Fly     E / Space — Scan', W / 2, 302);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PRESS ENTER OR SPACE TO LAUNCH', W / 2, 348);
    ctx.fillStyle = '#ff5555';
    ctx.font = '13px monospace';
    ctx.fillText('Warning: fuel and oxygen deplete over time.', W / 2, 384);
    ctx.textAlign = 'left';
  }

  // ── win screen ──────────────────────────────────────────────────
  if (phase === 'end' && win) {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(280, 180, 720, 280);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 46px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION COMPLETE', W / 2, 254);
    ctx.fillStyle = '#a0ffb0';
    ctx.font = '20px monospace';
    ctx.fillText('Ancient Relic secured. All six sites charted.', W / 2, 298);
    ctx.fillStyle = '#8aaabb';
    ctx.font = '16px monospace';
    ctx.fillText('Fuel: ' + Math.ceil(fuel) + '%   O₂: ' + Math.ceil(oxygen) + '%', W / 2, 334);
    ctx.fillStyle = '#ffe066';
    ctx.font = '15px monospace';
    ctx.fillText('Press ENTER to play again', W / 2, 374);
    ctx.textAlign = 'left';
  }

  // ── lose screen ─────────────────────────────────────────────────
  if (phase === 'end' && lose) {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(280, 180, 720, 280);
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 46px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lose === 'fuel' ? 'ENGINES DEAD' : 'OXYGEN DEPLETED', W / 2, 254);
    ctx.fillStyle = '#cc8888';
    ctx.font = '20px monospace';
    ctx.fillText('The void claims another surveyor.', W / 2, 298);
    ctx.fillStyle = '#8aaabb';
    ctx.font = '16px monospace';
    ctx.fillText('Sites charted: ' + log.length + ' / 6', W / 2, 334);
    ctx.fillStyle = '#ffe066';
    ctx.font = '15px monospace';
    ctx.fillText('Press ENTER to try again', W / 2, 374);
    ctx.textAlign = 'left';
  }
}
