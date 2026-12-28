import { GAME_STATES } from '../config/constants.js';
import { BaseState } from './baseState.js';

/**
 * Initial bootstrap state. Prepares engine session defaults and moves into MENU.
 */
export class BootState extends BaseState {
  enter() {
    this.engine.resetSession();
    this.engine.stateMachine.transitionTo(GAME_STATES.MENU);
  }
}
