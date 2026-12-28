/**
 * Canonical game state identifiers and shared engine constants.
 */
export const GAME_STATES = Object.freeze({
  BOOT: 'boot',
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver',
});

/**
 * Allowed transitions between game states.
 * Keeps state flow predictable and easy to audit.
 */
export const STATE_TRANSITIONS = Object.freeze({
  [GAME_STATES.BOOT]: [GAME_STATES.MENU],
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [GAME_STATES.PAUSED, GAME_STATES.GAME_OVER, GAME_STATES.MENU],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.GAME_OVER, GAME_STATES.MENU],
  [GAME_STATES.GAME_OVER]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
});

export const STATE_LABELS = Object.freeze({
  [GAME_STATES.BOOT]: 'Booting',
  [GAME_STATES.MENU]: 'Menu',
  [GAME_STATES.PLAYING]: 'Playing',
  [GAME_STATES.PAUSED]: 'Paused',
  [GAME_STATES.GAME_OVER]: 'Game Over',
});
