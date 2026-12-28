/**
 * Drives a requestAnimationFrame update/render loop with clamped delta time.
 */
export class AnimationLoop {
  /**
   * @param {(dt: number, elapsed: number) => void} tick
   * @param {object} [options]
   * @param {number} [options.maxDeltaTime=0.05]
   */
  constructor(tick, { maxDeltaTime = 0.05 } = {}) {
    this.tick = tick;
    this.maxDeltaTime = maxDeltaTime;
    this.running = false;
    this._rafId = null;
    this._lastTime = 0;
    this._elapsed = 0;
    this._frame = this._frame.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._frame);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _frame(now) {
    if (!this.running) return;
    const rawDt = (now - this._lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDeltaTime);
    this._lastTime = now;
    this._elapsed += dt;

    this.tick(dt, this._elapsed);
    this._rafId = requestAnimationFrame(this._frame);
  }
}
