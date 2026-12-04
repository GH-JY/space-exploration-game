export function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);

  // engine glow
  if (ship.thrusting) {
    const glow = ctx.createRadialGradient(-18, 0, 0, -18, 0, 24);
    glow.addColorStop(0, 'rgba(255,160,40,0.9)');
    glow.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-18, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // hull
  ctx.fillStyle = '#c8d4e0';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-14, -11);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-14, 11);
  ctx.closePath();
  ctx.fill();

  // cockpit
  ctx.fillStyle = '#5bc8f5';
  ctx.beginPath();
  ctx.ellipse(8, 0, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // engine nozzle
  ctx.fillStyle = '#607080';
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.lineTo(-18, -3);
  ctx.lineTo(-18, 3);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();

  // scan ring when scanning
  if (ship.scanning) {
    const r = 28 + Math.sin(t * 8) * 6;
    ctx.strokeStyle = 'rgba(80,230,180,0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}
