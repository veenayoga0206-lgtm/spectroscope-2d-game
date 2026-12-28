import { BaseState } from './baseState.js';

/**
 * End-of-run state presenting final session stats and restart options.
 */
export class GameOverState extends BaseState {
  render(ctx, view) {
    this.engine.scene.renderFrame(ctx, view, {
      mode: 'gameOver',
      angle: this.engine.session.phaseAngle,
      segments: this.engine.config.game.symmetrySegments,
      playTime: this.engine.session.playTime,
    });
  }
}
