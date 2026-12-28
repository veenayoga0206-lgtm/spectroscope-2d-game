import { GAME_STATES, STATE_LABELS } from '../config/constants.js';

/**
 * Syncs minimal DOM HUD, state badge, metrics, and state-transition controls
 * with the GameEngine. Throttles per-frame metric updates to avoid DOM thrash.
 */
export class HudController {
  /**
   * @param {import('../core/engine.js').GameEngine} engine
   * @param {object} [options]
   * @param {number} [options.metricsIntervalMs=120]
   */
  constructor(engine, { metricsIntervalMs = 120 } = {}) {
    this.engine = engine;
    this.metricsIntervalMs = metricsIntervalMs;
    this._lastMetricsUpdate = 0;

    this.statusEl = document.getElementById('status');
    this.stateBadgeEl = document.getElementById('state-badge');
    this.statsEl = document.getElementById('session-stats');
    this.overlayTitleEl = document.getElementById('overlay-title');
    this.overlayHintEl = document.getElementById('overlay-hint');
    this.overlayPanelEl = document.getElementById('state-overlay');
    this.actionsEl = document.getElementById('overlay-actions');
    this.hudControlsEl = document.getElementById('hud-controls');

    this._onClick = this._onClick.bind(this);
    document.addEventListener('click', this._onClick);

    this._unsubscribe = this.engine.subscribe((snapshot, reason) => {
      this._render(snapshot, reason);
    });
  }

  _onClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    switch (action) {
      case 'start':
        this.engine.startGame();
        break;
      case 'pause':
        this.engine.togglePause();
        break;
      case 'restart':
        this.engine.restartGame();
        break;
      case 'end':
        this.engine.endGame();
        break;
      case 'menu':
        this.engine.returnToMenu();
        break;
      default:
        break;
    }
  }

  _render(snapshot, reason) {
    const now = performance.now();
    const isUrgent = reason === 'init' || reason === 'state' || reason === 'resize';

    if (!isUrgent && now - this._lastMetricsUpdate < this.metricsIntervalMs) {
      return;
    }
    this._lastMetricsUpdate = now;

    const { state, fps, width, height, dpr, fixedStepHz, session } = snapshot;
    const label = STATE_LABELS[state] ?? String(state);

    if (this.stateBadgeEl) {
      this.stateBadgeEl.textContent = label;
      this.stateBadgeEl.dataset.state = state;
    }

    if (this.statusEl) {
      const fpsText = fps > 0 ? `${Math.round(fps)} FPS` : '— FPS';
      this.statusEl.textContent = `${width}×${height} @ ${dpr.toFixed(1)}x · ${fpsText} · ${fixedStepHz} Hz sim`;
    }

    if (this.statsEl) {
      this.statsEl.textContent = `Time ${session.playTime.toFixed(1)}s · Score ${session.score} · Lives ${session.lives} · Lvl ${session.level}`;
    }

    if (isUrgent) {
      this._updateControls(state);
    }
  }

  _updateControls(state) {
    if (this.hudControlsEl) {
      const isPlaying = state === GAME_STATES.PLAYING;
      const isPaused = state === GAME_STATES.PAUSED;
      this.hudControlsEl.hidden = !(isPlaying || isPaused);

      const pauseBtn = this.hudControlsEl.querySelector('[data-action="pause"]');
      if (pauseBtn) {
        pauseBtn.textContent = isPaused ? 'Resume (P)' : 'Pause (P)';
      }
    }

    if (!this.overlayPanelEl || !this.overlayTitleEl || !this.overlayHintEl || !this.actionsEl) {
      return;
    }

    if (state === GAME_STATES.PLAYING || state === GAME_STATES.BOOT) {
      this.overlayPanelEl.hidden = true;
      return;
    }

    this.overlayPanelEl.hidden = false;
    this.overlayPanelEl.dataset.state = state;

    if (state === GAME_STATES.MENU) {
      this.overlayTitleEl.textContent = 'Kaleido Spectroscope';
      this.overlayHintEl.textContent = 'Enter the rose-window nave.';
      this.actionsEl.innerHTML =
        '<button type="button" class="btn btn--primary" data-action="start">Enter (Enter)</button>';
    } else if (state === GAME_STATES.PAUSED) {
      this.overlayTitleEl.textContent = 'Paused';
      this.overlayHintEl.textContent = 'Simulation frozen. Press P or Esc to resume.';
      this.actionsEl.innerHTML = [
        '<button type="button" class="btn btn--primary" data-action="pause">Resume (P)</button>',
        '<button type="button" class="btn" data-action="restart">Restart (R)</button>',
        '<button type="button" class="btn" data-action="end">End Run (G)</button>',
        '<button type="button" class="btn" data-action="menu">Menu (M)</button>',
      ].join('');
    } else if (state === GAME_STATES.GAME_OVER) {
      const { session } = this.engine;
      this.overlayTitleEl.textContent = 'Game Over';
      this.overlayHintEl.textContent = `Run time: ${session.playTime.toFixed(1)}s · Final score: ${session.score}`;
      this.actionsEl.innerHTML = [
        '<button type="button" class="btn btn--primary" data-action="restart">Play Again (Enter)</button>',
        '<button type="button" class="btn" data-action="menu">Menu (M)</button>',
      ].join('');
    }
  }

  destroy() {
    document.removeEventListener('click', this._onClick);
    this._unsubscribe?.();
  }
}
