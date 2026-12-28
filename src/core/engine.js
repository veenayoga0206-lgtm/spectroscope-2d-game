import { GAME_STATES, STATE_TRANSITIONS } from '../config/constants.js';
import { SETTINGS } from '../config/settings.js';
import { CanvasManager } from './canvas.js';
import { AnimationLoop } from './loop.js';
import { InputManager } from './input.js';
import { StateMachine } from './stateMachine.js';
import { Scene } from '../renderer/scene.js';
import { BootState } from '../states/bootState.js';
import { MenuState } from '../states/menuState.js';
import { PlayingState } from '../states/playingState.js';
import { PausedState } from '../states/pausedState.js';
import { GameOverState } from '../states/gameOverState.js';

/**
 * Central game engine coordinating canvas management, fixed-timestep loop,
 * state machine, input bindings, configuration, and scene rendering.
 */
export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [config]
   */
  constructor(canvas, config = SETTINGS) {
    this.config = config;

    this.canvasManager = new CanvasManager(canvas, {
      maxDpr: config.display.maxDevicePixelRatio,
    });
    this.input = new InputManager(window);
    this.scene = new Scene(config);
    this.stateMachine = new StateMachine({
      allowedTransitions: STATE_TRANSITIONS,
    });

    this.session = this._createEmptySession();
    this._onResizeBound = () => this._handleResize();
    this._unbindInput = [];
    this._hudListeners = new Set();

    this.loop = new AnimationLoop(
      {
        update: (dt, simTime) => this._update(dt, simTime),
        render: (alpha, frameDt, elapsed) => this._render(alpha, frameDt, elapsed),
      },
      {
        fixedTimeStep: config.loop.fixedTimeStep,
        maxDeltaTime: config.loop.maxDeltaTime,
        maxSubSteps: config.loop.maxSubSteps,
        fpsSmoothing: config.loop.fpsSmoothing,
      },
    );

    this._registerStates();
    this._bindControls();
    this.stateMachine.onChange(() => this._notifySnapshot('state'));
    window.addEventListener('resize', this._onResizeBound);
  }

  _createEmptySession() {
    return {
      score: 0,
      lives: this.config.game.initialLives,
      level: this.config.game.initialLevel,
      playTime: 0,
      tickCount: 0,
      phaseAngle: 0,
    };
  }

  _registerStates() {
    this.stateMachine
      .register(GAME_STATES.BOOT, new BootState(this))
      .register(GAME_STATES.MENU, new MenuState(this))
      .register(GAME_STATES.PLAYING, new PlayingState(this))
      .register(GAME_STATES.PAUSED, new PausedState(this))
      .register(GAME_STATES.GAME_OVER, new GameOverState(this));
  }

  _bindControls() {
    const { controls } = this.config;

    this._unbindInput.push(
      this.input.bindKeys(controls.start, () => {
        if (this.state === GAME_STATES.MENU || this.state === GAME_STATES.GAME_OVER) {
          this.startGame();
        } else if (this.state === GAME_STATES.PAUSED) {
          this.resumeGame();
        }
      }),
      this.input.bindKeys(controls.pause, () => {
        this.togglePause();
      }),
      this.input.bindKeys(controls.restart, () => {
        if (this.state === GAME_STATES.GAME_OVER || this.state === GAME_STATES.PAUSED) {
          this.restartGame();
        }
      }),
      this.input.bindKeys(controls.menu, () => {
        if (this.state !== GAME_STATES.MENU) {
          this.returnToMenu();
        }
      }),
      this.input.bindKeys(controls.endRun, () => {
        if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED) {
          this.endGame();
        }
      }),
    );
  }

  get state() {
    return this.stateMachine.currentId;
  }

  resetSession() {
    this.session = this._createEmptySession();
    this.loop.resetTimers();
    this._notifySnapshot();
  }

  start() {
    if (this.stateMachine.currentId === null) {
      this.stateMachine.transitionTo(GAME_STATES.BOOT);
    }
    this.loop.start();
    this._notifySnapshot();
  }

  stop() {
    this.loop.stop();
  }

  startGame() {
    this.stateMachine.transitionTo(GAME_STATES.PLAYING);
  }

  pauseGame() {
    this.stateMachine.transitionTo(GAME_STATES.PAUSED);
  }

  resumeGame() {
    this.stateMachine.transitionTo(GAME_STATES.PLAYING);
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.pauseGame();
    } else if (this.state === GAME_STATES.PAUSED) {
      this.resumeGame();
    }
  }

  restartGame() {
    this.stateMachine.transitionTo(GAME_STATES.PLAYING, { reset: true }, { force: true });
  }

  endGame() {
    this.stateMachine.transitionTo(GAME_STATES.GAME_OVER);
  }

  returnToMenu() {
    this.stateMachine.transitionTo(GAME_STATES.MENU);
  }

  /**
   * Subscribes a listener to engine snapshot updates.
   * @param {(snapshot: object, reason: string) => void} listener
   */
  subscribe(listener) {
    this._hudListeners.add(listener);
    listener(this.getSnapshot(), 'init');
    return () => {
      this._hudListeners.delete(listener);
    };
  }

  getSnapshot() {
    return {
      state: this.state,
      fps: this.loop.fps,
      width: this.canvasManager.width,
      height: this.canvasManager.height,
      dpr: this.canvasManager.dpr,
      fixedStepHz: Math.round(1 / this.config.loop.fixedTimeStep),
      session: { ...this.session },
    };
  }

  _notifySnapshot(reason = 'frame') {
    const snapshot = this.getSnapshot();
    for (const listener of this._hudListeners) {
      listener(snapshot, reason);
    }
  }

  _handleResize() {
    this._notifySnapshot('resize');
  }

  _update(fixedDt, simTime) {
    this.stateMachine.update(fixedDt, simTime);
  }

  _render(alpha, frameDt, elapsed) {
    const view = {
      width: this.canvasManager.width,
      height: this.canvasManager.height,
      dpr: this.canvasManager.dpr,
      alpha,
      frameDt,
      elapsed,
    };

    this.stateMachine.render(this.canvasManager.ctx, view);
    this._notifySnapshot('frame');
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResizeBound);
    for (const unbind of this._unbindInput) {
      unbind();
    }
    this._unbindInput = [];
    this._hudListeners.clear();
    this.input.destroy();
    this.canvasManager.destroy();
  }
}
