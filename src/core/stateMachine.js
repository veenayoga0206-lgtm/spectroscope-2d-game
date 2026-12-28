/**
 * Finite state machine coordinating game state registration,
 * transition validation, lifecycle hooks, and change subscriptions.
 */
export class StateMachine {
  /**
   * @param {object} [options]
   * @param {Record<string, readonly string[]>} [options.allowedTransitions]
   */
  constructor({ allowedTransitions = null } = {}) {
    this.allowedTransitions = allowedTransitions;
    this.states = new Map();
    this.currentId = null;
    this.previousId = null;
    this.current = null;
    this._listeners = new Set();
  }

  /**
   * @param {string} id
   * @param {import('../states/baseState.js').BaseState} stateInstance
   */
  register(id, stateInstance) {
    this.states.set(id, stateInstance);
    return this;
  }

  /**
   * Subscribes to state changes. Returns an unsubscribe function.
   * @param {(nextId: string, prevId: string|null, payload?: any) => void} listener
   */
  onChange(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  canTransition(nextId) {
    if (!this.states.has(nextId)) return false;
    if (this.currentId === null) return true;
    if (!this.allowedTransitions) return true;
    const allowed = this.allowedTransitions[this.currentId];
    return Array.isArray(allowed) && allowed.includes(nextId);
  }

  /**
   * Transitions to a registered state, running exit/enter hooks.
   * @param {string} nextId
   * @param {any} [payload]
   * @param {object} [options]
   * @param {boolean} [options.force=false]
   * @returns {boolean} True if transition occurred.
   */
  transitionTo(nextId, payload = undefined, { force = false } = {}) {
    if (!this.states.has(nextId)) {
      throw new Error(`Unknown game state: "${nextId}"`);
    }

    if (!force && this.currentId === nextId) {
      return false;
    }

    if (!force && !this.canTransition(nextId)) {
      console.warn(
        `Blocked invalid state transition: ${String(this.currentId)} -> ${nextId}`,
      );
      return false;
    }

    const prevId = this.currentId;
    const prevState = this.current;
    const nextState = this.states.get(nextId);

    prevState?.exit?.(nextId, payload);

    this.previousId = prevId;
    this.currentId = nextId;
    this.current = nextState;

    nextState.enter?.(prevId, payload);

    // Notify listeners only if enter() did not immediately trigger another transition
    if (this.currentId === nextId) {
      for (const listener of this._listeners) {
        listener(nextId, prevId, payload);
      }
    }

    return true;
  }

  update(dt, simTime) {
    this.current?.update?.(dt, simTime);
  }

  render(ctx, view) {
    this.current?.render?.(ctx, view);
  }
}
