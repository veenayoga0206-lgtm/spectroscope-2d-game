import { TAU } from '../utils/math.js';

/**
 * Renders an ornate Gothic stained-glass rose window with layered jewel-toned
 * petals, dark leaded cames, outer medallions, trefoil collar, and glowing oculus.
 * Static geometry is cached to an offscreen canvas and rebuilt only on size/DPR change.
 */
export class RoseWindow {
  /**
   * @param {import('../config/settings.js').SETTINGS} config
   */
  constructor(config) {
    this.config = config;
    this._cache = null;
    this._cachedRadius = 0;
    this._cachedDpr = 0;
  }

  /**
   * Computes the rose window layout metrics for a given viewport.
   * @param {number} width
   * @param {number} height
   */
  getLayout(width, height) {
    const { roseCenterYRatio } = this.config.environment;
    const radius = Math.max(84, Math.min(width * 0.31, height * 0.315));
    const cx = width * 0.5;
    const cy = Math.max(radius * 1.11 + 10, height * roseCenterYRatio);
    return { cx, cy, radius };
  }

  _ensureCache(radius, dpr) {
    const roundedRadius = Math.round(radius);
    if (
      this._cache &&
      this._cachedRadius === roundedRadius &&
      Math.abs(this._cachedDpr - dpr) < 0.01
    ) {
      return;
    }

    const padding = Math.ceil(roundedRadius * 0.16);
    const size = (roundedRadius + padding) * 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(size * dpr));
    canvas.height = Math.max(1, Math.ceil(size * dpr));

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(size * 0.5, size * 0.5);

    this._bakeRoseWindow(ctx, roundedRadius);

    this._cache = canvas;
    this._cacheLogicalSize = size;
    this._cachedRadius = roundedRadius;
    this._cachedDpr = dpr;
  }

  _bakeRoseWindow(ctx, R) {
    const { rosePetals, glassPalette, leadColor, stoneDark, stoneMid, stoneLight } =
      this.config.environment;
    const step = TAU / rosePetals;
    const halfStep = step * 0.5;

    // 1. Carved outer stone surround & recessed molding
    const stoneOuter = R * 1.11;
    const stoneGrad = ctx.createRadialGradient(0, 0, R * 0.92, 0, 0, stoneOuter);
    stoneGrad.addColorStop(0, stoneDark);
    stoneGrad.addColorStop(0.45, stoneLight);
    stoneGrad.addColorStop(0.75, stoneMid);
    stoneGrad.addColorStop(1, stoneDark);

    ctx.fillStyle = stoneGrad;
    ctx.beginPath();
    ctx.arc(0, 0, stoneOuter, 0, TAU);
    ctx.fill();

    // Subtle stone voussoir block joints
    ctx.save();
    ctx.strokeStyle = 'rgba(5, 6, 12, 0.55)';
    ctx.lineWidth = Math.max(1, R * 0.008);
    for (let i = 0; i < rosePetals * 2; i += 1) {
      const a = i * (TAU / (rosePetals * 2));
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 1.005, Math.sin(a) * R * 1.005);
      ctx.lineTo(Math.cos(a) * stoneOuter, Math.sin(a) * stoneOuter);
      ctx.stroke();
    }
    ctx.restore();

    // Deep leaded backing disc
    ctx.fillStyle = leadColor;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.01, 0, TAU);
    ctx.fill();

    // 2. Outer stained-glass border ring (background mosaic behind medallions)
    for (let i = 0; i < rosePetals; i += 1) {
      const a0 = i * step;
      const a1 = a0 + step;
      const swatch = glassPalette[(i + 3) % glassPalette.length];

      const g = ctx.createRadialGradient(0, 0, R * 0.78, 0, 0, R * 0.985);
      g.addColorStop(0, swatch.deep);
      g.addColorStop(0.55, swatch.mid);
      g.addColorStop(1, swatch.deep);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.985, a0, a1);
      ctx.arc(0, 0, R * 0.79, a1, a0, true);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(1.5, R * 0.014);
      ctx.stroke();
    }

    // 3. Outer ring of jeweled circular medallions with inner glass petals
    const medRingR = R * 0.885;
    const medR = R * 0.088;
    for (let i = 0; i < rosePetals; i += 1) {
      const a = i * step;
      const mx = Math.cos(a) * medRingR;
      const my = Math.sin(a) * medRingR;
      const swatch = glassPalette[i % glassPalette.length];

      ctx.save();
      ctx.translate(mx, my);

      // Lead rim
      ctx.fillStyle = leadColor;
      ctx.beginPath();
      ctx.arc(0, 0, medR * 1.14, 0, TAU);
      ctx.fill();

      // Jewel core gradient
      const mg = ctx.createRadialGradient(-medR * 0.18, -medR * 0.18, medR * 0.08, 0, 0, medR);
      mg.addColorStop(0, '#fff7e8');
      mg.addColorStop(0.28, swatch.light);
      mg.addColorStop(0.75, swatch.mid);
      mg.addColorStop(1, swatch.deep);

      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, medR, 0, TAU);
      ctx.fill();

      // Quatrefoil leadwork inside medallion
      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(1, R * 0.008);
      for (let q = 0; q < 4; q += 1) {
        const qa = (q * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(
          Math.cos(qa) * medR * 0.42,
          Math.sin(qa) * medR * 0.42,
          medR * 0.34,
          0,
          TAU,
        );
        ctx.stroke();
      }

      ctx.restore();
    }

    // Small interstitial diamond jewels between outer medallions
    for (let i = 0; i < rosePetals; i += 1) {
      const a = i * step + halfStep;
      const swatch = glassPalette[(i + 2) % glassPalette.length];
      ctx.save();
      ctx.rotate(a);
      ctx.translate(R * 0.87, 0);

      const dg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.055);
      dg.addColorStop(0, swatch.light);
      dg.addColorStop(0.7, swatch.mid);
      dg.addColorStop(1, swatch.deep);

      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(R * 0.055, 0);
      ctx.lineTo(0, R * 0.032);
      ctx.lineTo(-R * 0.055, 0);
      ctx.lineTo(0, -R * 0.032);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(1.2, R * 0.009);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Primary lancet petal ring (pointed Gothic arches radiating from inner ring)
    const lancetInner = R * 0.34;
    const lancetOuter = R * 0.775;
    for (let i = 0; i < rosePetals; i += 1) {
      const a = i * step;
      const swatch = glassPalette[i % glassPalette.length];
      const halfWidth = step * 0.41;

      ctx.save();
      ctx.rotate(a);

      // Petal path
      ctx.beginPath();
      ctx.moveTo(lancetInner, -Math.sin(halfWidth * 0.65) * lancetInner);
      ctx.quadraticCurveTo(
        R * 0.57,
        -Math.sin(halfWidth) * R * 0.61,
        lancetOuter,
        0,
      );
      ctx.quadraticCurveTo(
        R * 0.57,
        Math.sin(halfWidth) * R * 0.61,
        lancetInner,
        Math.sin(halfWidth * 0.65) * lancetInner,
      );
      ctx.closePath();

      const pg = ctx.createLinearGradient(lancetInner, 0, lancetOuter, 0);
      pg.addColorStop(0, swatch.deep);
      pg.addColorStop(0.32, swatch.mid);
      pg.addColorStop(0.7, swatch.light);
      pg.addColorStop(1, '#fff6eb');

      ctx.fillStyle = pg;
      ctx.fill();

      // Delicate leaded glass facet lines inside each lancet
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(10, 12, 22, 0.55)';
      ctx.lineWidth = Math.max(1, R * 0.006);
      ctx.beginPath();
      ctx.moveTo(lancetInner, 0);
      ctx.lineTo(lancetOuter, 0);
      ctx.stroke();

      // Cross diamond mullions
      for (const frac of [0.46, 0.58, 0.68]) {
        const rx = R * frac;
        const hw = Math.sin(halfWidth * 0.85) * rx;
        ctx.beginPath();
        ctx.moveTo(rx - R * 0.045, 0);
        ctx.lineTo(rx, -hw * 0.55);
        ctx.lineTo(rx + R * 0.045, 0);
        ctx.lineTo(rx, hw * 0.55);
        ctx.closePath();
        ctx.stroke();
      }

      // Luminous inner specular highlight on glass
      const shine = ctx.createRadialGradient(R * 0.63, 0, R * 0.01, R * 0.58, 0, R * 0.16);
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shine;
      ctx.fillRect(lancetInner, -R * 0.25, lancetOuter - lancetInner, R * 0.5);
      ctx.restore();

      // Bold outer lead came around petal
      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(2, R * 0.015);
      ctx.stroke();

      ctx.restore();
    }

    // Interstitial dark-jewel spandrels between lancet tips
    for (let i = 0; i < rosePetals; i += 1) {
      const a = i * step + halfStep;
      const swatch = glassPalette[(i + 4) % glassPalette.length];

      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(R * 0.58, -R * 0.055);
      ctx.lineTo(R * 0.745, 0);
      ctx.lineTo(R * 0.58, R * 0.055);
      ctx.lineTo(R * 0.48, 0);
      ctx.closePath();

      const sg = ctx.createLinearGradient(R * 0.48, 0, R * 0.745, 0);
      sg.addColorStop(0, swatch.deep);
      sg.addColorStop(0.55, swatch.mid);
      sg.addColorStop(1, swatch.light);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(1.5, R * 0.012);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Middle rosette ring (dark lead collar + trefoil lotus petals)
    ctx.strokeStyle = leadColor;
    ctx.lineWidth = Math.max(3, R * 0.022);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.34, 0, TAU);
    ctx.stroke();

    for (let i = 0; i < rosePetals; i += 1) {
      const a = i * step + halfStep;
      const swatch = glassPalette[(i + 1) % glassPalette.length];

      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(R * 0.16, 0);
      ctx.quadraticCurveTo(R * 0.27, -R * 0.088, R * 0.365, 0);
      ctx.quadraticCurveTo(R * 0.27, R * 0.088, R * 0.16, 0);
      ctx.closePath();

      const lg = ctx.createRadialGradient(R * 0.28, 0, R * 0.01, R * 0.26, 0, R * 0.12);
      lg.addColorStop(0, '#fff9ed');
      lg.addColorStop(0.35, swatch.light);
      lg.addColorStop(0.8, swatch.mid);
      lg.addColorStop(1, swatch.deep);

      ctx.fillStyle = lg;
      ctx.fill();
      ctx.strokeStyle = leadColor;
      ctx.lineWidth = Math.max(1.8, R * 0.013);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Central glowing kaleidoscopic oculus
    const oculusR = R * 0.165;
    ctx.fillStyle = leadColor;
    ctx.beginPath();
    ctx.arc(0, 0, oculusR * 1.12, 0, TAU);
    ctx.fill();

    for (let i = 0; i < rosePetals; i += 1) {
      const a0 = i * step;
      const a1 = a0 + step;
      const swatch = glassPalette[(i + 2) % glassPalette.length];

      const og = ctx.createRadialGradient(0, 0, oculusR * 0.08, 0, 0, oculusR);
      og.addColorStop(0, '#fffdf4');
      og.addColorStop(0.35, '#ffe7a8');
      og.addColorStop(0.68, swatch.light);
      og.addColorStop(1, swatch.mid);

      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, oculusR, a0, a1);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(12, 13, 22, 0.72)';
      ctx.lineWidth = Math.max(1.1, R * 0.008);
      ctx.stroke();
    }

    // Crisp luminous center jewel star
    const centerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, oculusR * 0.42);
    centerGlow.addColorStop(0, '#ffffff');
    centerGlow.addColorStop(0.45, 'rgba(255, 240, 198, 0.92)');
    centerGlow.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, oculusR * 0.42, 0, TAU);
    ctx.fill();

    // Inner stone/lead crisp double ring for architectural weight
    ctx.strokeStyle = leadColor;
    ctx.lineWidth = Math.max(2.5, R * 0.018);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.785, 0, TAU);
    ctx.stroke();

    ctx.lineWidth = Math.max(3, R * 0.022);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.002, 0, TAU);
    ctx.stroke();

    // Thin gold filigree highlight along inner rim
    ctx.strokeStyle = 'rgba(255, 224, 155, 0.34)';
    ctx.lineWidth = Math.max(1, R * 0.005);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.015, 0, TAU);
    ctx.stroke();
  }

  /**
   * Draws the cached stained-glass rose window plus subtle animated light shimmer.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number, dpr: number }} view
   * @param {{ angle: number, mode: string }} state
   */
  render(ctx, view, { angle = 0, mode = 'menu' }) {
    const { cx, cy, radius } = this.getLayout(view.width, view.height);
    this._ensureCache(radius, view.dpr);

    // Outer ambient chromatic halo behind the window
    const haloIntensity = mode === 'playing' ? 0.36 : mode === 'gameOver' ? 0.16 : 0.28;
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.72);
    halo.addColorStop(0, `rgba(255, 214, 165, ${haloIntensity})`);
    halo.addColorStop(0.38, `rgba(116, 132, 255, ${haloIntensity * 0.72})`);
    halo.addColorStop(0.7, `rgba(155, 42, 145, ${haloIntensity * 0.36})`);
    halo.addColorStop(1, 'rgba(8, 9, 18, 0)');

    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.72, 0, TAU);
    ctx.fill();

    // Cached detailed stained glass
    const drawSize = this._cacheLogicalSize;
    ctx.drawImage(this._cache, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);

    // Live kaleidoscopic shimmer overlay (additive translucent sweep)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.99, 0, TAU);
    ctx.clip();

    ctx.globalCompositeOperation = 'lighter';
    const shimmerAlpha = mode === 'playing' ? 0.11 : mode === 'menu' ? 0.08 : 0.03;
    const petals = this.config.environment.rosePetals;
    const palette = this.config.environment.glassPalette;

    for (let i = 0; i < 6; i += 1) {
      const a = angle + (i / 6) * TAU;
      const swatch = palette[i % palette.length];
      ctx.save();
      ctx.rotate(a);

      const beamGrad = ctx.createLinearGradient(0, 0, radius, 0);
      beamGrad.addColorStop(0, 'rgba(255, 248, 224, 0.12)');
      beamGrad.addColorStop(0.55, swatch.light);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalAlpha = shimmerAlpha * (0.75 + 0.25 * Math.sin(angle * 2 + i));
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, -Math.PI / petals, Math.PI / petals);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Subtle breathing glow at the oculus core
    const pulse = 0.5 + 0.5 * Math.sin(angle * 2.2);
    const corePulse = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.22);
    corePulse.addColorStop(0, `rgba(255, 248, 218, ${0.18 + pulse * 0.14})`);
    corePulse.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.globalAlpha = mode === 'gameOver' ? 0.35 : 1;
    ctx.fillStyle = corePulse;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.22, 0, TAU);
    ctx.fill();

    ctx.restore();
  }
}
