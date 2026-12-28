import { BaseState } from './baseState.js';

/**
 * Paused state: simulation updates halt while the frozen canvas remains rendered.
 */
export class PausedState extends BaseState {
  render(ctx, view) {
    this.engine.scene.renderFrame(ctx, view, {
      mode: 'paused',
      angle: this.engine.session.phaseAngle,
      segments: this.engine.config.game.symmetrySegments,
      playTime: this.engine.session.playTime,
    });
  }
}
