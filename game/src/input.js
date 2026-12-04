export class InputState {
  constructor(canvas) {
    this.keys = {};
    this.mouse = { x: 640, y: 360 };
    this._kd = e => { this.keys[e.code] = true; };
    this._ku = e => { this.keys[e.code] = false; };
    this._mm = e => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
    canvas.addEventListener('mousemove', this._mm);
  }

  isDown(code) { return !!this.keys[code]; }

  get thrustX() {
    return (this.isDown('KeyD') || this.isDown('ArrowRight') ? 1 : 0)
         - (this.isDown('KeyA') || this.isDown('ArrowLeft')  ? 1 : 0);
  }

  get thrustY() {
    return (this.isDown('KeyS') || this.isDown('ArrowDown') ? 1 : 0)
         - (this.isDown('KeyW') || this.isDown('ArrowUp')   ? 1 : 0);
  }

  get scanning()    { return this.isDown('KeyE') || this.isDown('Space'); }
  get confirming()  { return this.isDown('Enter') || this.isDown('Space'); }
  get thrusting()   { return this.thrustX !== 0 || this.thrustY !== 0; }

  destroy(canvas) {
    window.removeEventListener('keydown', this._kd);
    window.removeEventListener('keyup', this._ku);
    canvas.removeEventListener('mousemove', this._mm);
  }
}
