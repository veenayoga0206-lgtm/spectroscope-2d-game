/**
 * Renders the grand central perspective walkway leading toward the rose window:
 * stone slabs, brass inlaid trim, central spectroscope runner, flanking low
 * balustrades with gothic piers, and colored stained-glass caustic reflections.
 */
export class Walkway {
  /**
   * @param {import('../config/settings.js').SETTINGS} config
   */
  constructor(config) {
    this.config = config;
  }

  /**
   * Maps a normalized depth t in [0 (horizon), 1 (foreground bottom)]
   * using perspective easing so closer flagstones expand naturally.
   */
  _projectY(t, horizonY, bottomY) {
    const eased = Math.pow(t, 2.25);
    return horizonY + (bottomY - horizonY) * eased;
  }

  _halfWidthAt(t, topHalfW, bottomHalfW) {
    const eased = Math.pow(t, 2.25);
    return topHalfW + (bottomHalfW - topHalfW) * eased;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ width: number, height: number }} view
   * @param {{ angle: number, mode: string }} state
   */
  render(ctx, view, { angle = 0, mode = 'menu' }) {
    const { width, height } = view;
    const env = this.config.environment;
    const cx = width * 0.5;
    const horizonY = height * env.horizonYRatio;
    const bottomY = height;

    const topHalfW = width * env.walkwayTopWidthRatio * 0.5;
    const bottomHalfW = Math.min(width * 0.44, width * env.walkwayBottomWidthRatio * 0.5);

    // 1. Dark recessed side plinth / elevated walkway skirt beneath balustrades
    const skirtTopHalfW = topHalfW * 1.18;
    const skirtBottomHalfW = bottomHalfW * 1.24;

    // Carved stone threshold sill anchoring the walkway to the rose window base
    const sillHalfW = topHalfW * 1.55;
    const sillH = Math.max(6, height * 0.014);
    const sillGrad = ctx.createLinearGradient(0, horizonY - sillH, 0, horizonY + sillH * 0.6);
    sillGrad.addColorStop(0, '#3e3558');
    sillGrad.addColorStop(0.55, '#1d1f33');
    sillGrad.addColorStop(1, '#090a14');
    ctx.fillStyle = sillGrad;
    ctx.fillRect(cx - sillHalfW, horizonY - sillH, sillHalfW * 2, sillH * 1.6);

    ctx.strokeStyle = 'rgba(255, 224, 152, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - sillHalfW, horizonY - sillH);
    ctx.lineTo(cx + sillHalfW, horizonY - sillH);
    ctx.stroke();

    const skirtGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    skirtGrad.addColorStop(0, '#070811');
    skirtGrad.addColorStop(0.5, '#0b0d18');
    skirtGrad.addColorStop(1, '#101322');

    ctx.fillStyle = skirtGrad;
    ctx.beginPath();
    ctx.moveTo(cx - skirtTopHalfW, horizonY);
    ctx.lineTo(cx + skirtTopHalfW, horizonY);
    ctx.lineTo(cx + skirtBottomHalfW, bottomY);
    ctx.lineTo(cx - skirtBottomHalfW, bottomY);
    ctx.closePath();
    ctx.fill();

    // Soft colored abyss glow flanking the outer edges of the walkway
    const sideGlowIntensity = mode === 'gameOver' ? 0.08 : 0.14;
    for (const side of [-1, 1]) {
      const gx = cx + side * (bottomHalfW * 0.95);
      const glow = ctx.createRadialGradient(
        gx,
        horizonY + (bottomY - horizonY) * 0.42,
        10,
        gx,
        horizonY + (bottomY - horizonY) * 0.42,
        width * 0.34,
      );
      const color =
        side < 0
          ? `rgba(82, 128, 255, ${sideGlowIntensity})`
          : `rgba(214, 72, 152, ${sideGlowIntensity})`;
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(8, 9, 18, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, horizonY, width, bottomY - horizonY);
    }

    // 2. Main stone walkway deck
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW, horizonY);
    ctx.lineTo(cx + topHalfW, horizonY);
    ctx.lineTo(cx + bottomHalfW, bottomY);
    ctx.lineTo(cx - bottomHalfW, bottomY);
    ctx.closePath();

    const deckGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    deckGrad.addColorStop(0, '#2a2240');
    deckGrad.addColorStop(0.18, '#1e1f33');
    deckGrad.addColorStop(0.65, '#131626');
    deckGrad.addColorStop(1, '#0d101c');
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.clip();

    // Subtle alternating polished flagstone rows
    const rows = env.walkwayRows;
    for (let i = 0; i < rows; i += 1) {
      const t0 = i / rows;
      const t1 = (i + 1) / rows;
      const y0 = this._projectY(t0, horizonY, bottomY);
      const y1 = this._projectY(t1, horizonY, bottomY);
      const hw0 = this._halfWidthAt(t0, topHalfW, bottomHalfW);
      const hw1 = this._halfWidthAt(t1, topHalfW, bottomHalfW);

      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        ctx.beginPath();
        ctx.moveTo(cx - hw0, y0);
        ctx.lineTo(cx + hw0, y0);
        ctx.lineTo(cx + hw1, y1);
        ctx.lineTo(cx - hw1, y1);
        ctx.closePath();
        ctx.fill();
      }

      // Mortar seam line
      ctx.strokeStyle = 'rgba(5, 7, 14, 0.72)';
      ctx.lineWidth = Math.max(0.8, 0.6 + t1 * 1.8);
      ctx.beginPath();
      ctx.moveTo(cx - hw1, y1);
      ctx.lineTo(cx + hw1, y1);
      ctx.stroke();

      // Subtle top stone bevel highlight
      ctx.strokeStyle = 'rgba(180, 198, 255, 0.08)';
      ctx.lineWidth = Math.max(0.5, t1 * 0.9);
      ctx.beginPath();
      ctx.moveTo(cx - hw1, y1 + 1);
      ctx.lineTo(cx + hw1, y1 + 1);
      ctx.stroke();
    }

    // Converging longitudinal slab joints (5 lanes across the walkway)
    ctx.strokeStyle = 'rgba(5, 7, 14, 0.62)';
    for (const lane of [-0.62, -0.24, 0.24, 0.62]) {
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + topHalfW * lane, horizonY);
      ctx.lineTo(cx + bottomHalfW * lane, bottomY);
      ctx.stroke();
    }

    // 3. Projected stained-glass caustic reflections across the polished stone
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const causticAlpha = mode === 'gameOver' ? env.causticOpacity * 0.35 : env.causticOpacity;
    const palette = env.glassPalette;
    const causticCount = 6;

    for (let i = 0; i < causticCount; i += 1) {
      const t = (i + 0.55) / causticCount;
      const y = this._projectY(t, horizonY, bottomY);
      const hw = this._halfWidthAt(t, topHalfW, bottomHalfW);
      const sway = Math.sin(angle * 0.9 + i * 1.3) * hw * 0.08;
      const swatch = palette[i % palette.length];
      const rx = hw * (0.48 + 0.14 * Math.sin(angle + i));
      const ry = Math.max(8, (bottomY - horizonY) * (0.045 + t * 0.085));

      const cg = ctx.createRadialGradient(cx + sway, y, 0, cx + sway, y, Math.max(rx, ry));
      cg.addColorStop(0, swatch.light);
      cg.addColorStop(0.55, swatch.mid);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalAlpha = causticAlpha * (1.0 - t * 0.32);
      ctx.save();
      ctx.translate(cx + sway, y);
      ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx, ry), 0, TAU_SAFE);
      ctx.fill();
      ctx.restore();
    }

    // Soft side-shifted ruby & sapphire rose-petal floor pools
    for (let i = 0; i < 4; i += 1) {
      const t = 0.28 + i * 0.2;
      const side = i % 2 === 0 ? -1 : 1;
      const y = this._projectY(t, horizonY, bottomY);
      const hw = this._halfWidthAt(t, topHalfW, bottomHalfW);
      const swatch = palette[(i * 2 + 1) % palette.length];
      const ox = cx + side * hw * 0.44;
      const r = hw * 0.42;

      const pg = ctx.createRadialGradient(ox, y, 0, ox, y, r);
      pg.addColorStop(0, swatch.light);
      pg.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.globalAlpha = causticAlpha * 0.65;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(ox, y, r, r * 0.3, 0, 0, TAU_SAFE);
      ctx.fill();
    }
    ctx.restore();

    // 4. Central inlaid luminous runner stripe guiding toward the rose window
    const runnerGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    runnerGrad.addColorStop(0, 'rgba(255, 232, 178, 0.72)');
    runnerGrad.addColorStop(0.45, 'rgba(130, 212, 255, 0.36)');
    runnerGrad.addColorStop(1, 'rgba(218, 178, 102, 0.22)');

    ctx.fillStyle = runnerGrad;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW * 0.22, horizonY);
    ctx.lineTo(cx + topHalfW * 0.22, horizonY);
    ctx.lineTo(cx + bottomHalfW * 0.19, bottomY);
    ctx.lineTo(cx - bottomHalfW * 0.19, bottomY);
    ctx.closePath();
    ctx.fill();

    // Ornate diamond inlays along the central runner
    for (let i = 1; i < rows; i += 2) {
      const t = i / rows;
      const y = this._projectY(t, horizonY, bottomY);
      const hw = this._halfWidthAt(t, topHalfW, bottomHalfW);
      const dw = hw * 0.115;
      const dh = Math.max(4, (bottomY - horizonY) * (0.012 + t * 0.048));
      const swatch = palette[i % palette.length];

      ctx.fillStyle = swatch.mid;
      ctx.globalAlpha = mode === 'gameOver' ? 0.3 : 0.58;
      ctx.beginPath();
      ctx.moveTo(cx, y - dh);
      ctx.lineTo(cx + dw, y);
      ctx.lineTo(cx, y + dh);
      ctx.lineTo(cx - dw, y);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = env.brassColor;
      ctx.lineWidth = Math.max(0.7, 0.6 + t * 1.1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Brass runner edge trim
    ctx.strokeStyle = env.brassColor;
    for (const edge of [-0.22, 0.22]) {
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + topHalfW * edge, horizonY);
      ctx.lineTo(cx + bottomHalfW * (edge * 0.87), bottomY);
      ctx.stroke();
    }

    // Horizon glow where the walkway meets the stained-glass base
    const thresholdGlow = ctx.createRadialGradient(
      cx,
      horizonY,
      2,
      cx,
      horizonY,
      topHalfW * 2.2,
    );
    thresholdGlow.addColorStop(0, 'rgba(255, 232, 184, 0.56)');
    thresholdGlow.addColorStop(0.5, 'rgba(130, 170, 255, 0.2)');
    thresholdGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = thresholdGlow;
    ctx.fillRect(cx - bottomHalfW, horizonY - 2, bottomHalfW * 2, (bottomY - horizonY) * 0.35);

    ctx.restore();

    // 5. Flanking stone curbs, brass rails, and perspective balustrade piers
    for (const side of [-1, 1]) {
      const topX = cx + side * topHalfW;
      const botX = cx + side * bottomHalfW;
      const curbTopOut = cx + side * (topHalfW * 1.13);
      const curbBotOut = cx + side * (bottomHalfW * 1.13);

      // Raised stone curb face
      const curbGrad = ctx.createLinearGradient(topX, horizonY, botX, bottomY);
      curbGrad.addColorStop(0, '#3a3456');
      curbGrad.addColorStop(0.5, '#25293e');
      curbGrad.addColorStop(1, '#191d2e');

      ctx.fillStyle = curbGrad;
      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(curbTopOut, horizonY);
      ctx.lineTo(curbBotOut, bottomY);
      ctx.lineTo(botX, bottomY);
      ctx.closePath();
      ctx.fill();

      // Inner brass edge strip marking walkway boundary clearly
      ctx.strokeStyle = env.brassHighlight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(botX, bottomY);
      ctx.stroke();

      // Low Gothic balustrade piers spaced in perspective
      const pierCount = 6;
      for (let i = 0; i < pierCount; i += 1) {
        const t = (i + 0.6) / pierCount;
        const py = this._projectY(t, horizonY, bottomY);
        const hw = this._halfWidthAt(t, topHalfW, bottomHalfW);
        const px = cx + side * (hw * 1.07);
        const pierW = 4 + t * 14;
        const pierH = 12 + t * 62;

        // Pier body
        ctx.fillStyle = '#1b1f31';
        ctx.fillRect(px - pierW * 0.5, py - pierH, pierW, pierH);

        // Rim light facing the rose window
        ctx.fillStyle = 'rgba(255, 224, 178, 0.22)';
        ctx.fillRect(
          side < 0 ? px + pierW * 0.2 : px - pierW * 0.5,
          py - pierH,
          Math.max(1.5, pierW * 0.28),
          pierH,
        );

        // Small glowing finial bead atop each pier
        const finialColor = palette[i % palette.length].light;
        ctx.fillStyle = mode === 'gameOver' ? 'rgba(255, 118, 138, 0.55)' : finialColor;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(px, py - pierH - 2, Math.max(1.5, 1.4 + t * 2.8), 0, TAU_SAFE);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Top angled stone handrail connecting the pier tops
      const railTopY = horizonY - 10;
      const railBotY = bottomY - 76;
      ctx.strokeStyle = 'rgba(218, 184, 128, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + side * (topHalfW * 1.07), railTopY);
      ctx.lineTo(cx + side * (bottomHalfW * 1.07), railBotY);
      ctx.stroke();
    }
  }
}

const TAU_SAFE = Math.PI * 2;
