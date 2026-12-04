const POOL = 400;

export class Particles {
  constructor() {
    this.px  = new Float32Array(POOL);
    this.py  = new Float32Array(POOL);
    this.vx  = new Float32Array(POOL);
    this.vy  = new Float32Array(POOL);
    this.life = new Float32Array(POOL);
    this.maxL = new Float32Array(POOL);
    this.head = 0;
  }

  spawn(x, y, vx, vy, life) {
    const i = this.head % POOL;
    this.px[i] = x; this.py[i] = y;
    this.vx[i] = vx; this.vy[i] = vy;
    this.life[i] = life; this.maxL[i] = life;
    this.head = (i + 1) % POOL;
  }

  update(dt) {
    for (let i = 0; i < POOL; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      this.px[i] += this.vx[i] * dt;
      this.py[i] += this.vy[i] * dt;
      this.vx[i] *= 0.97;
      this.vy[i] *= 0.97;
    }
  }

  draw(ctx, camX, camY) {
    for (let i = 0; i < POOL; i++) {
      if (this.life[i] <= 0) continue;
      const t   = this.life[i] / this.maxL[i];
      const sx  = this.px[i] - camX;
      const sy  = this.py[i] - camY;
      const a   = t * 0.9;
      const r   = 1.5 + (1 - t) * 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${200 + (1-t)*55|0},${120 + t*80|0},${40 + t*60|0},${a})`;
      ctx.fill();
    }
  }
}
