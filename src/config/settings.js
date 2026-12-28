/**
 * Centralized configuration for display, loop timing, gameplay defaults,
 * keyboard controls, environment design, and visual theme.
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
    symmetrySegments: 12,
    baseOrbitSpeed: 0.28,  // radians/sec gentle rose-window light drift
    pausedTimeScale: 0,
  }),

  environment: Object.freeze({
    rosePetals: 12,
    roseCenterYRatio: 0.365,
    horizonYRatio: 0.615,
    walkwayTopWidthRatio: 0.115,
    walkwayBottomWidthRatio: 0.56,
    walkwayRows: 12,
    dustMoteCount: 44,
    lightBeamOpacity: 0.12,
    causticOpacity: 0.24,
    leadColor: '#0c0d16',
    stoneDark: '#0c0e18',
    stoneMid: '#181b2a',
    stoneLight: '#282d44',
    brassColor: 'rgba(218, 178, 102, 0.72)',
    brassHighlight: 'rgba(255, 224, 152, 0.52)',
    glassPalette: Object.freeze([
      Object.freeze({ light: '#ff6b9d', mid: '#c81d66', deep: '#4c0a2a' }), // ruby rose
      Object.freeze({ light: '#ffbe55', mid: '#e07a16', deep: '#5c2805' }), // cathedral amber
      Object.freeze({ light: '#4be8d8', mid: '#0d9488', deep: '#07363a' }), // emerald teal
      Object.freeze({ light: '#68b5ff', mid: '#2563eb', deep: '#0c1f5c' }), // cobalt sapphire
      Object.freeze({ light: '#c48aff', mid: '#7c3aed', deep: '#2b0f5e' }), // royal amethyst
      Object.freeze({ light: '#ff8a5b', mid: '#c2410c', deep: '#4a1707' }), // vermilion flame
    ]),
  }),

  controls: Object.freeze({
    start: Object.freeze(['Enter', 'Space']),
    pause: Object.freeze(['KeyP', 'Escape']),
    restart: Object.freeze(['KeyR']),
    menu: Object.freeze(['KeyM']),
    endRun: Object.freeze(['KeyG']),
  }),

  theme: Object.freeze({
    backgroundColor: '#080912',
    guideColor: 'rgba(140, 175, 255, 0.18)',
    axisColor: 'rgba(140, 175, 255, 0.28)',
    accentColor: 'rgba(110, 210, 255, 0.85)',
    pausedTint: 'rgba(8, 9, 18, 0.54)',
    gameOverTint: 'rgba(28, 8, 16, 0.62)',
    gameOverAccent: 'rgba(255, 118, 138, 0.85)',
    mutedAccent: 'rgba(170, 185, 215, 0.55)',
    textPrimary: '#e6ebf5',
    textMuted: 'rgba(230, 235, 245, 0.72)',
  }),
});
