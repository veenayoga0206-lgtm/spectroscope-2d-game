/**
 * Lightweight keyboard and pointer input tracker with clean teardown.
 */
export class InputManager {
  /**
   * @param {HTMLElement|Window} [target=window]
   * @param {object} [options]
   * @param {string[]} [options.preventDefaultCodes]
   */
  constructor(target = window, { preventDefaultCodes = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] } = {}) {
    this.target = target;
    this.preventDefaultCodes = new Set(preventDefaultCodes);
    this.keysDown = new Set();
    this._actionHandlers = new Map();

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);

    this.target.addEventListener('keydown', this._onKeyDown);
    this.target.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  /**
   * Registers a callback invoked on keydown (non-repeat) for any of the given KeyboardEvent.code values.
   * @param {readonly string[]} codes
   * @param {(code: string, event: KeyboardEvent) => void} handler
   */
  bindKeys(codes, handler) {
    for (const code of codes) {
      if (!this._actionHandlers.has(code)) {
        this._actionHandlers.set(code, new Set());
      }
      this._actionHandlers.get(code).add(handler);
    }
    return () => {
      for (const code of codes) {
        this._actionHandlers.get(code)?.delete(handler);
      }
    };
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  _onKeyDown(event) {
    if (this.preventDefaultCodes.has(event.code)) {
      event.preventDefault();
    }

    const wasDown = this.keysDown.has(event.code);
    this.keysDown.add(event.code);

    if (wasDown || event.repeat) return;

    const handlers = this._actionHandlers.get(event.code);
    if (!handlers) return;
    for (const handler of handlers) {
      handler(event.code, event);
    }
  }

  _onKeyUp(event) {
    this.keysDown.delete(event.code);
  }

  _onBlur() {
    this.keysDown.clear();
  }

  destroy() {
    this.target.removeEventListener('keydown', this._onKeyDown);
    this.target.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.keysDown.clear();
    this._actionHandlers.clear();
  }
}
