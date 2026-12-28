import { TAU } from '../utils/math.js';

/**
 * Renders the vaulted cathedral backdrop, gothic framing arches, subtle
 * volumetric light shafts emanating from the rose window, and drifting dust motes.
 */
export class Atmosphere {
  /**
   * @param {import('../config/settings.js').SETTINGS} config
   */
  constructor(config) {
    this.config = config;
    this.motes = this._createMotes(config.environment.dustMoteCount);
  }

  _createMotes(count) {
    const motes = [];
    const palette = this.config.environment.glassPalette;
    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random distribution so layout looks balanced immediately
      const seed = (i + 1) * 12.9898;
      const r1 = (Math.sin(seed * 78.233) * 43758.5453) % 1;
      const r2 = (Math.sin(seed * 45.164) * 28471.3127) % 1;
      const r3 = (Math.sin(seed * 19.713) * 19381.9183) % 1;

      motes.push({
        x: Math.abs(r1),
        y: Math.abs(r2),
        size: 0.9 + Math.abs(r3) * 2.1,
        speedY: 0.008 + Math.abs(r2) * 0.018,
        driftPhase: Math.abs(r1) * TAU,
        driftAmp: 0.008 + Math.abs(r3) * 0.014,
        alpha: 0.24 + Math.abs(r3) * 0.55,
        color: palette[i % palette.length].light,
      });
    }
    return motes;
  }

  /**
   * Advances suspended dust mote drift.
   * @param {number} dt
   */
  update(dt) {
    for (const mote of this.motes) {
      mote.y -= mote.speedY * dt;
      mote.driftPhase += dt * 0.7;
      if (mote.y < -0.02) {
        mote.y = 1.02;
      }
    }
  }

  /**
   * Draws the deep cathedral vaulted backdrop and pointed side arch ribs.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number }} view
   * @param {{ cx: number, cy: number, radius: number }} roseLayout
   */
  renderBackdrop(ctx, view, roseLayout) {
    const { width, height } = view;
    const { cx, cy, radius } = roseLayout;

    // Deep indigo-to-obsidian radial cathedral atmosphere
    const bg = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, Math.max(width, height) * 0.88);
    bg.addColorStop(0, '#221b3f');
    bg.addColorStop(0.32, '#131229');
    bg.addColorStop(0.7, '#0a0b16');
    bg.addColorStop(1, '#05060c');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle Gothic pointed-arch ribs framing the rose window
    ctx.save();
    const archColor = 'rgba(18, 22, 42, 0.78)';
    const rimColor = 'rgba(130, 148, 220, 0.13)';

    // Outer vaulted cathedral arch silhouette curving behind the window
    for (const scale of [1.18, 1.38]) {
      const rx = radius * scale;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = scale > 1.25 ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - rx, height * 0.62);
      ctx.lineTo(cx - rx, cy + radius * 0.05);
      ctx.quadraticCurveTo(cx - rx, cy - rx * 0.92, cx, cy - rx * 1.16);
      ctx.quadraticCurveTo(cx + rx, cy - rx * 0.92, cx + rx, cy + radius * 0.05);
      ctx.lineTo(cx + rx, height * 0.62);
      ctx.stroke();
    }

    // Flanking stone nave columns framing left and right edges
    const colWidth = Math.max(24, width * 0.06);
    for (const side of [-1, 1]) {
      const baseX = side < 0 ? 0 : width - colWidth;
      const colGrad = ctx.createLinearGradient(
        baseX,
        0,
        baseX + colWidth,
        0,
      );
      if (side < 0) {
        colGrad.addColorStop(0, '#05060b');
        colGrad.addColorStop(0.78, archColor);
        colGrad.addColorStop(1, 'rgba(92, 114, 196, 0.18)');
      } else {
        colGrad.addColorStop(0, 'rgba(188, 92, 152, 0.16)');
        colGrad.addColorStop(0.22, archColor);
        colGrad.addColorStop(1, '#05060b');
      }
      ctx.fillStyle = colGrad;
      ctx.fillRect(baseX, 0, colWidth, height);

      // Tall lancet side-window faint glow strips on distant cathedral walls
      const wallX = side < 0 ? width * 0.14 : width * 0.86;
      const lancetW = Math.max(12, width * 0.022);
      const lancetH = Math.min(height * 0.34, radius * 1.15);
      const lancetY = cy - lancetH * 0.48;
      const lg = ctx.createLinearGradient(0, lancetY, 0, lancetY + lancetH);
      if (side < 0) {
        lg.addColorStop(0, 'rgba(104, 181, 255, 0.22)');
        lg.addColorStop(0.6, 'rgba(124, 58, 237, 0.16)');
        lg.addColorStop(1, 'rgba(12, 14, 28, 0.02)');
      } else {
        lg.addColorStop(0, 'rgba(255, 190, 85, 0.2)');
        lg.addColorStop(0.6, 'rgba(200, 29, 102, 0.15)');
        lg.addColorStop(1, 'rgba(12, 14, 28, 0.02)');
      }

      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(wallX - lancetW * 0.5, lancetY + lancetH);
      ctx.lineTo(wallX - lancetW * 0.5, lancetY + lancetW);
      ctx.quadraticCurveTo(wallX, lancetY - lancetW * 0.4, wallX + lancetW * 0.5, lancetY + lancetW);
      ctx.lineTo(wallX + lancetW * 0.5, lancetY + lancetH);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Draws soft colored volumetric god-rays fanning forward from the rose window
   * and illuminated floating dust motes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number }} view
   * @param {{ cx: number, cy: number, radius: number }} roseLayout
   * @param {{ angle: number, mode: string }} state
   */
  renderForegroundLight(ctx, view, roseLayout, { angle = 0, mode = 'menu' }) {
    const { width, height } = view;
    const { cx, cy, radius } = roseLayout;
    const { lightBeamOpacity, glassPalette } = this.config.environment;
    const intensity = mode === 'gameOver' ? 0.3 : mode === 'paused' ? 0.6 : 1;

    // Volumetric colored light shafts fanning downward over the walkway
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rays = 5;
    for (let i = 0; i < rays; i += 1) {
      const spread = (i - (rays - 1) * 0.5) * 0.26;
      const sway = Math.sin(angle * 0.7 + i * 1.4) * 0.04;
      const rayAngle = Math.PI * 0.5 + spread + sway;
      const endX = cx + Math.cos(rayAngle) * height * 0.95;
      const endY = cy + Math.sin(rayAngle) * height * 0.95;
      const topSpread = radius * 0.2;
      const botSpread = width * 0.14;
      const swatch = glassPalette[i % glassPalette.length];

      const grad = ctx.createLinearGradient(cx, cy, endX, endY);
      grad.addColorStop(0, swatch.light);
      grad.addColorStop(0.55, swatch.mid);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalAlpha = lightBeamOpacity * intensity * (0.72 + 0.28 * Math.sin(angle + i));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx - topSpread * 0.5, cy + radius * 0.1);
      ctx.lineTo(cx + topSpread * 0.5, cy + radius * 0.1);
      ctx.lineTo(endX + botSpread * 0.5, endY);
      ctx.lineTo(endX - botSpread * 0.5, endY);
      ctx.closePath();
      ctx.fill();
    }

    // Floating illuminated dust motes
    for (const mote of this.motes) {
      const mx = (mote.x + Math.sin(mote.driftPhase) * mote.driftAmp) * width;
      const my = mote.y * height;
      const dx = mx - cx;
      const dy = my - cy;
      const dist = Math.hypot(dx, dy);
      const proximity = Math.max(0.18, 1 - dist / (Math.max(width, height) * 0.72));

      ctx.globalAlpha = mote.alpha * proximity * intensity;
      ctx.fillStyle = mote.color;
      ctx.beginPath();
      ctx.arc(mx, my, mote.size, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }
}
