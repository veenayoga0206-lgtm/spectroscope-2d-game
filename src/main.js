import { SETTINGS } from './config/settings.js';
import { GameEngine } from './core/engine.js';
import { HudController } from './ui/hud.js';

function init() {
  const canvas = document.getElementById('stage');
  const engine = new GameEngine(canvas, SETTINGS);
  const hud = new HudController(engine);

  engine.start();

  // Clean teardown if the page is unloaded
  window.addEventListener('beforeunload', () => {
    hud.destroy();
    engine.destroy();
  });
}

init();
