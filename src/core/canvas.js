/**
 * Manages an HTML5 2D canvas element with automatic viewport resizing
 * and device-pixel-ratio scaling.
 */
export class CanvasManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {number} [options.maxDpr=2]
   */
  constructor(canvas, { maxDpr = 2 } = {}) {
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new TypeError('CanvasManager requires an HTMLCanvasElement.');
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to acquire 2D rendering context.');
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.maxDpr = maxDpr;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this._onResize = () => this.resize();
    this.resize();
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);

    this.width = width;
    this.height = height;
    this.dpr = dpr;

    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
