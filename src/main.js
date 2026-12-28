import { SETTINGS } from './config/settings.js';
import { CanvasManager } from './core/canvas.js';
import { AnimationLoop } from './core/loop.js';
import { Scene } from './renderer/scene.js';

function init() {
  const canvas = document.getElementById('stage');
  const statusEl = document.getElementById('status');

  const canvasManager = new CanvasManager(canvas, {
    maxDpr: SETTINGS.maxDevicePixelRatio,
  });
  const scene = new Scene(canvasManager);

  const updateStatus = () => {
    if (!statusEl) return;
    statusEl.textContent = `Phase 1 · Canvas ready (${canvasManager.width}×${canvasManager.height} @ ${canvasManager.dpr.toFixed(1)}x)`;
  };

  updateStatus();
  window.addEventListener('resize', updateStatus);

  const loop = new AnimationLoop(
    (dt, elapsed) => {
      scene.render(dt, elapsed);
    },
    { maxDeltaTime: SETTINGS.maxDeltaTime },
  );

  loop.start();
}

init();
