import { GAME_STATES } from '../config/constants.js';
import { BaseState } from './baseState.js';

/**
 * Active gameplay state running on the fixed-timestep simulation loop.
 */
export class PlayingState extends BaseState {
  enter(prevState, payload) {
    // Only reset session stats when starting a fresh run or explicitly restarting
    if (prevState !== GAME_STATES.PAUSED || payload?.reset) {
      this.engine.resetSession();
    }
  }

  update(dt) {
    const { session, config } = this.engine;
    session.playTime += dt;
    session.tickCount += 1;
    session.phaseAngle += dt * config.game.baseOrbitSpeed;
    this.engine.scene.update(dt);
  }

  render(ctx, view) {
    this.engine.scene.renderFrame(ctx, view, {
      mode: 'playing',
      angle: this.engine.session.phaseAngle,
      segments: this.engine.config.game.symmetrySegments,
      playTime: this.engine.session.playTime,
    });
  }
}
