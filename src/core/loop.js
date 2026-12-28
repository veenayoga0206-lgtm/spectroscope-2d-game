/**
 * Drives a fixed-timestep update loop paired with a requestAnimationFrame
 * render callback, delta-time clamping, and smoothed FPS reporting.
 */
export class AnimationLoop {
  /**
   * @param {object} callbacks
   * @param {(fixedDt: number, simTime: number) => void} callbacks.update
   * @param {(alpha: number, frameDt: number, elapsed: number) => void} callbacks.render
   * @param {object} [options]
   * @param {number} [options.fixedTimeStep=1/60]
   * @param {number} [options.maxDeltaTime=0.05]
   * @param {number} [options.maxSubSteps=5]
   * @param {number} [options.fpsSmoothing=0.1]
   */
  constructor(
    { update, render },
    {
      fixedTimeStep = 1 / 60,
      maxDeltaTime = 0.05,
      maxSubSteps = 5,
      fpsSmoothing = 0.1,
    } = {},
  ) {
    if (typeof update !== 'function' || typeof render !== 'function') {
      throw new TypeError('AnimationLoop requires update and render callbacks.');
    }

    this.update = update;
    this.render = render;
    this.fixedTimeStep = fixedTimeStep;
    this.maxDeltaTime = maxDeltaTime;
    this.maxSubSteps = maxSubSteps;
    this.fpsSmoothing = fpsSmoothing;

    this.running = false;
    this.fps = 0;
    this.frameDelta = 0;
    this.elapsed = 0;
    this.simTime = 0;

    this._accumulator = 0;
    this._rafId = null;
    this._lastTime = 0;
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

  resetTimers() {
    this._accumulator = 0;
    this.simTime = 0;
    this._lastTime = performance.now();
  }

  _frame(now) {
    if (!this.running) return;

    const rawDt = (now - this._lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDeltaTime);
    this._lastTime = now;

    this.frameDelta = dt;
    this.elapsed += dt;
    this._accumulator += dt;

    if (rawDt > 0) {
      const instantFps = 1 / rawDt;
      this.fps =
        this.fps === 0
          ? instantFps
          : this.fps + (instantFps - this.fps) * this.fpsSmoothing;
    }

    let steps = 0;
    while (this._accumulator >= this.fixedTimeStep && steps < this.maxSubSteps) {
      this.update(this.fixedTimeStep, this.simTime);
      this.simTime += this.fixedTimeStep;
      this._accumulator -= this.fixedTimeStep;
      steps += 1;
    }

    // Discard excess accumulated time if maxSubSteps was hit to avoid spiraling
    if (steps === this.maxSubSteps && this._accumulator >= this.fixedTimeStep) {
      this._accumulator = 0;
    }

    const alpha = this._accumulator / this.fixedTimeStep;
    this.render(alpha, dt, this.elapsed);

    this._rafId = requestAnimationFrame(this._frame);
  }
}
