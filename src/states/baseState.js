/**
 * Base interface for all game states managed by the StateMachine.
 */
export class BaseState {
  /**
   * @param {import('../core/engine.js').GameEngine} engine
   */
  constructor(engine) {
    this.engine = engine;
  }

  /** @param {string|null} _prevState @param {any} _payload */
  enter(_prevState, _payload) {}

  /** @param {string} _nextState @param {any} _payload */
  exit(_nextState, _payload) {}

  /** @param {number} _dt @param {number} _simTime */
  update(_dt, _simTime) {}

  /**
   * @param {CanvasRenderingContext2D} _ctx
   * @param {{ width: number, height: number, dpr: number, alpha: number, elapsed: number }} _view
   */
  render(_ctx, _view) {}
}
