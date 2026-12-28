import { TAU } from '../utils/math.js';

/**
 * Phase 2 structural renderer. Visualizes the configured symmetry frame
 * and current game state (menu, playing, paused, gameOver) cleanly.
 */
export class Scene {
  /**
   * @param {import('../config/settings.js').SETTINGS} config
   */
  constructor(config) {
    this.config = config;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number, dpr: number, alpha: number, elapsed: number }} view
   * @param {{ mode: string, angle: number, segments: number, playTime?: number }} state
   */
  renderFrame(ctx, view, { mode, angle = 0, segments = 8 }) {
    const { width, height } = view;
    const { theme } = this.config;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const radius = Math.min(width, height) * 0.31;

    // Background clear
    ctx.fillStyle = theme.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const accent =
      mode === 'gameOver'
        ? theme.gameOverAccent
        : mode === 'paused'
          ? theme.mutedAccent
          : theme.accentColor;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer & inner calibration rings
    ctx.strokeStyle = theme.guideColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.52, 0, TAU);
    ctx.stroke();

    // Radial symmetry axes driven by config.game.symmetrySegments
    ctx.strokeStyle = theme.axisColor;
    for (let i = 0; i < segments; i += 1) {
      const a = (i / segments) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
      ctx.stroke();
    }

    // Symmetrical orbit markers confirming fixed-timestep simulation
    const markerRadius = mode === 'playing' ? 4.5 : 3;
    ctx.fillStyle = accent;
    for (let i = 0; i < segments; i += 1) {
      const a = angle + (i / segments) * TAU;
      const mx = Math.cos(a) * radius;
      const my = Math.sin(a) * radius;
      ctx.beginPath();
      ctx.arc(mx, my, markerRadius, 0, TAU);
      ctx.fill();
    }

    // Center hub
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.stroke();

    ctx.restore();

    // Subtle dim layer when paused or game over
    if (mode === 'paused' || mode === 'gameOver') {
      ctx.fillStyle = theme.pausedTint;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
