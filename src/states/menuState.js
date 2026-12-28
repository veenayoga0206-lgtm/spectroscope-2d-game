import { BaseState } from './baseState.js';

/**
 * Title / landing menu state before a run begins.
 */
export class MenuState extends BaseState {
  update(dt) {
    // Gentle idle shimmer and dust drift on the landing screen
    this.engine.session.phaseAngle += dt * this.engine.config.game.baseOrbitSpeed * 0.65;
    this.engine.scene.update(dt);
  }

  render(ctx, view) {
    this.engine.scene.renderFrame(ctx, view, {
      mode: 'menu',
      angle: this.engine.session.phaseAngle,
      segments: this.engine.config.game.symmetrySegments,
    });
  }
}
