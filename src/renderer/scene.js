import { SETTINGS } from '../config/settings.js';
import { TAU } from '../utils/math.js';

/**
 * Placeholder Phase 1 scene confirming canvas sizing, DPR scaling,
 * and the animation loop are working cleanly.
 */
export class Scene {
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
  }

  /**
   * @param {number} _dt
   * @param {number} elapsed
   */
  render(_dt, elapsed) {
    const { ctx, width, height } = this.canvasManager;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const radius = Math.min(width, height) * 0.3;

    // Clear background
    ctx.fillStyle = SETTINGS.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Subtle radial placeholder guide for future kaleidoscope/spectroscope layers
    ctx.save();
    ctx.translate(cx, cy);

    ctx.strokeStyle = SETTINGS.guideColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-radius * 1.2, 0);
    ctx.lineTo(radius * 1.2, 0);
    ctx.moveTo(0, -radius * 1.2);
    ctx.lineTo(0, radius * 1.2);
    ctx.stroke();

    // Gentle rotating marker to confirm animation loop is active
    const angle = elapsed * 0.6;
    const mx = Math.cos(angle) * radius;
    const my = Math.sin(angle) * radius;

    ctx.fillStyle = SETTINGS.accentColor;
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, TAU);
    ctx.fill();

    ctx.restore();
  }
}
