/**
 * Centralized configuration for display, loop timing, gameplay defaults,
 * keyboard controls, and visual theme.
 */
export const SETTINGS = Object.freeze({
  display: Object.freeze({
    maxDevicePixelRatio: 2,
    showDebugMetrics: true,
  }),

  loop: Object.freeze({
    targetFps: 60,
    fixedTimeStep: 1 / 60, // seconds per simulation tick
    maxDeltaTime: 0.05,    // clamps large frame spikes (e.g., tab switches)
    maxSubSteps: 5,        // caps fixed-step catch-up iterations per frame
    fpsSmoothing: 0.1,     // exponential moving average factor
  }),

  game: Object.freeze({
    initialLives: 3,
    initialLevel: 1,
    symmetrySegments: 8,
    baseOrbitSpeed: 0.75, // radians/sec placeholder motion for Phase 2
    pausedTimeScale: 0,
  }),

  controls: Object.freeze({
    start: Object.freeze(['Enter', 'Space']),
    pause: Object.freeze(['KeyP', 'Escape']),
    restart: Object.freeze(['KeyR']),
    menu: Object.freeze(['KeyM']),
    endRun: Object.freeze(['KeyG']),
  }),

  theme: Object.freeze({
    backgroundColor: '#0b0d14',
    guideColor: 'rgba(140, 175, 255, 0.18)',
    axisColor: 'rgba(140, 175, 255, 0.28)',
    accentColor: 'rgba(110, 210, 255, 0.85)',
    pausedTint: 'rgba(11, 13, 20, 0.58)',
    gameOverAccent: 'rgba(255, 118, 138, 0.85)',
    mutedAccent: 'rgba(170, 185, 215, 0.55)',
    textPrimary: '#e6ebf5',
    textMuted: 'rgba(230, 235, 245, 0.65)',
  }),
});
