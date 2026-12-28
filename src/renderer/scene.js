import { Atmosphere } from './atmosphere.js';
import { RoseWindow } from './roseWindow.js';
import { Walkway } from './walkway.js';

/**
 * Composes the Phase 3 stained-glass rose-window environment in depth order:
 * cathedral backdrop -> rose window -> central perspective walkway -> volumetric light & dust.
 */
export class Scene {
  /**
   * @param {import('../config/settings.js').SETTINGS} config
   */
  constructor(config) {
    this.config = config;
    this.atmosphere = new Atmosphere(config);
    this.roseWindow = new RoseWindow(config);
    this.walkway = new Walkway(config);
  }

  /**
   * Updates animated ambient environment elements (dust motes).
   * @param {number} dt
   */
  update(dt) {
    this.atmosphere.update(dt);
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number, dpr: number, alpha: number, elapsed: number }} view
   * @param {{ mode: string, angle: number, playTime?: number }} state
   */
  renderFrame(ctx, view, { mode = 'menu', angle = 0 }) {
    const { width, height } = view;
    const { theme } = this.config;
    const roseLayout = this.roseWindow.getLayout(width, height);

    // 1. Deep vaulted cathedral backdrop & side arch framing
    this.atmosphere.renderBackdrop(ctx, view, roseLayout);

    // 2. Central glowing stained-glass rose window (offscreen-cached + shimmer)
    this.roseWindow.render(ctx, view, { angle, mode });

    // 3. Central perspective stone walkway with caustic stained-glass reflections
    this.walkway.render(ctx, view, { angle, mode });

    // 4. Soft volumetric colored light shafts and suspended dust motes
    this.atmosphere.renderForegroundLight(ctx, view, roseLayout, { angle, mode });

    // 5. State mood tint overlays
    if (mode === 'paused') {
      ctx.fillStyle = theme.pausedTint;
      ctx.fillRect(0, 0, width, height);
    } else if (mode === 'gameOver') {
      ctx.fillStyle = theme.gameOverTint;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
