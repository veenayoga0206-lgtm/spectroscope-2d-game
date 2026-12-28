import { BaseState } from './baseState.js';

/**
 * Title / landing menu state before a run begins.
 */
export class MenuState extends BaseState {
  update(dt) {
    // Gentle idle rotation for the background reticle
    this.engine.session.phaseAngle += dt * this.engine.config.game.baseOrbitSpeed * 0.45;
  }

  render(ctx, view) {
    this.engine.scene.renderFrame(ctx, view, {
      mode: 'menu',
      angle: this.engine.session.phaseAngle,
      segments: this.engine.config.game.symmetrySegments,
    });
  }
}
