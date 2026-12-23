/**
 * Shared Generative DesignStudio.webp Botanical Scanner & Particle VFX
 */
export function createFlowerHeroVfx({ canvas, heroTrackEl = null, reducedMotion = false } = {}) {
  const REDUCED_MOTION = reducedMotion;
  let activeHeroBeat = 0;
  let ptrInside = false;
  let ptrX = -200;
  let ptrY = -200;
  const onPtrMove = (e) => { ptrInside = true; ptrX = e.clientX; ptrY = e.clientY; };
  const onPtrLeave = () => { ptrInside = false; };
  window.addEventListener('pointermove', onPtrMove, { passive: true });
  window.addEventListener('pointerleave', onPtrLeave, { passive: true });
  if (!canvas) return { setBeatTarget() {}, destroy() {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = "./assets/DesignStudio.webp";

  let vw = 0;
  let vh = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Flower bounding box inside viewport
  let flowerX = 0;
  let flowerY = 0;
  let flowerW = 0;
  let flowerH = 0;
  let curCenterXFrac = 0.74;

  // Pre-rendered crisp downscaled offscreen image for blazing-fast sharp window clips
  const crispCanvas = document.createElement("canvas");
  const crispCtx = crispCanvas.getContext("2d");

  // Color-sampled organic particles (normalized 0..1 inside flower box)
  let particles = [];
  let dust = [];
  let windows = [];

  // Interactive pointer tracking
  let smPtrX = -999;
  let smPtrY = -999;

  // Curated botanical focal points on DesignStudio.webp:
  // 2 prominent large clarity windows (index 0 & 1) + 7 compact varied micro-boxes!
  const LARGE_ANCHORS = [
    { u: 0.44, v: 0.34, w: 0.25, h: 0.23 }, // Large clarity frame — vibrant orange crown petals
    { u: 0.58, v: 0.56, w: 0.24, h: 0.19 }, // Large clarity frame — cobalt-blue tongue & spathe
    { u: 0.34, v: 0.44, w: 0.22, h: 0.20 }, // Alternate large clarity frame — left petal & heart
  ];

  const SMALL_ANCHORS = [
    { u: 0.44, v: 0.26, w: 0.062, h: 0.062 }, // Compact square — crown tips
    { u: 0.28, v: 0.41, w: 0.086, h: 0.046 }, // Sleek wide rectangle — left petal
    { u: 0.64, v: 0.50, w: 0.050, h: 0.070 }, // Tall micro-frame — cobalt accent
    { u: 0.52, v: 0.66, w: 0.090, h: 0.050 }, // Horizontal scanner — spathe
    { u: 0.39, v: 0.20, w: 0.042, h: 0.042 }, // Tiny precision square — petal tip
    { u: 0.75, v: 0.65, w: 0.056, h: 0.040 }, // Small horizontal — beak tip
    { u: 0.26, v: 0.80, w: 0.048, h: 0.078 }, // Vertical micro-frame — emerald stem
  ];

  function createFocusWindow(idx, stagger = false) {
    const isLarge = idx < 2;
    const pool = isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const a = pool[(isLarge ? idx : idx - 2) % pool.length];
    const jitterU = (Math.random() - 0.5) * (isLarge ? 0.08 : 0.14);
    const jitterV = (Math.random() - 0.5) * (isLarge ? 0.08 : 0.12);
    const w = a.w * (isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const h = a.h * (isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const u = Math.max(0.08, Math.min(0.90 - w, a.u - w * 0.5 + jitterU));
    const v = Math.max(0.06, Math.min(0.92 - h, a.v - h * 0.5 + jitterV));
    const maxLife = isLarge ? 5.2 + Math.random() * 2.6 : 3.4 + Math.random() * 2.8;

    return {
      isLarge,
      u,
      v,
      w,
      h,
      tu: u,
      tv: v,
      tw: w,
      th: h,
      age: stagger ? Math.random() * maxLife : 0,
      maxLife,
      zoom: isLarge ? 1.02 + Math.random() * 0.04 : 1.05 + Math.random() * 0.10,
      hasGrid: isLarge || idx < 5,
      coord: (0.15 + Math.floor(Math.random() * 12) * 0.1).toFixed(2),
    };
  }

  function retargetWindow(win, idx) {
    const pool = win.isLarge ? LARGE_ANCHORS : SMALL_ANCHORS;
    const pick = Math.floor(Math.random() * pool.length);
    const a = pool[pick];
    const jitterU = (Math.random() - 0.5) * (win.isLarge ? 0.08 : 0.14);
    const jitterV = (Math.random() - 0.5) * (win.isLarge ? 0.08 : 0.12);
    const w = a.w * (win.isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    const h = a.h * (win.isLarge ? 0.90 + Math.random() * 0.22 : 0.76 + Math.random() * 0.50);
    win.tu = Math.max(0.08, Math.min(0.90 - w, a.u - w * 0.5 + jitterU));
    win.tv = Math.max(0.06, Math.min(0.92 - h, a.v - h * 0.5 + jitterV));
    win.tw = w;
    win.th = h;
    win.age = 0;
    win.maxLife = win.isLarge ? 5.2 + Math.random() * 2.6 : 3.4 + Math.random() * 2.8;
    win.zoom = win.isLarge ? 1.02 + Math.random() * 0.04 : 1.05 + Math.random() * 0.10;
    win.coord = (0.15 + Math.floor(Math.random() * 12) * 0.1).toFixed(2);
  }

  function sampleFlowerPixels() {
    const sampleW = 190;
    const sampleH = Math.round(sampleW * (img.naturalHeight / Math.max(1, img.naturalWidth)));
    const sCanvas = document.createElement("canvas");
    sCanvas.width = sampleW;
    sCanvas.height = sampleH;
    const sCtx = sCanvas.getContext("2d", { willReadFrequently: true });
    sCtx.drawImage(img, 0, 0, sampleW, sampleH);
    const data = sCtx.getImageData(0, 0, sampleW, sampleH).data;

    const candidates = [];
    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        const idx = (y * sampleW + x) * 4;
        const a = data[idx + 3];
        if (a > 38) {
          candidates.push({
            u: x / sampleW,
            v: y / sampleH,
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
            a: a / 255,
          });
        }
      }
    }

    // Evenly subsample ~2,650 authentic color particles for silky 60fps
    const TARGET_COUNT = 2650;
    const step = Math.max(1, Math.floor(candidates.length / TARGET_COUNT));
    particles = [];
    for (let i = 0; i < candidates.length; i += step) {
      const c = candidates[i];
      const isStreak = Math.random() > 0.66;
      particles.push({
        u: c.u,
        v: c.v,
        rgb: `${c.r},${c.g},${c.b}`,
        baseA: c.a,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.85,
        driftX: (Math.random() - 0.5) * 34,
        driftY: (Math.random() - 0.56) * 58,
        size: isStreak ? 1.35 + Math.random() * 1.15 : 1.3 + Math.random() * 1.65,
        streakH: isStreak ? 6 + Math.random() * 20 : 0,
      });
    }

    // Sparse ambient micro-dust drifting around the flower
    dust = Array.from({ length: 72 }, () => ({
      u: -0.15 + Math.random() * 1.3,
      v: -0.05 + Math.random() * 1.1,
      size: 0.9 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
      alpha: 0.16 + Math.random() * 0.36,
    }));

    windows = Array.from({ length: 9 }, (_, i) => createFocusWindow(i, true));
  }

  function resizeCanvas() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!img.naturalWidth) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const isMobile = vw <= 860;
    flowerH = Math.min(vh * (isMobile ? 0.56 : 0.79), vw * (isMobile ? 0.81 : 0.56));
    flowerW = flowerH * aspect;
    // Anchor the diagonal stem cleanly to the bottom edge so the cut never floats in mid-air
    flowerY = vh - flowerH + 18;

    // Pre-scale crisp image once per resize + feather the very bottom 5% cleanly into transparency
    crispCanvas.width = Math.max(1, Math.round(flowerW * dpr));
    crispCanvas.height = Math.max(1, Math.round(flowerH * dpr));
    crispCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    crispCtx.clearRect(0, 0, flowerW, flowerH);
    crispCtx.drawImage(img, 0, 0, flowerW, flowerH);
    crispCtx.globalCompositeOperation = "destination-in";
    const stemFade = crispCtx.createLinearGradient(0, flowerH * 0.88, 0, flowerH);
    stemFade.addColorStop(0, "rgba(0,0,0,1)");
    stemFade.addColorStop(1, "rgba(0,0,0,0)");
    crispCtx.fillStyle = stemFade;
    crispCtx.fillRect(0, 0, flowerW, flowerH);
    crispCtx.globalCompositeOperation = "source-over";
  }

  window.addEventListener("pointermove", (e) => {
    ptrX = e.clientX;
    ptrY = e.clientY;
    ptrInside = true;
  });
  window.addEventListener("pointerleave", () => {
    ptrInside = false;
  });

  function drawGridLine(x1, y1, x2, y2, alpha) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.16, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(0.84, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawCrispFocusWindow(wx, wy, ww, wh, zoom, alpha, fx, fy, coordText, withGrid) {
    if (alpha < 0.02) return;

    // 1. Optional extending architectural axis hairlines + decimal coordinate tag
    if (withGrid) {
      const gAlpha = alpha * 0.22;
      const padV = Math.max(70, flowerH * 0.18);
      const padH = Math.max(90, flowerW * 0.24);
      const lineTop = Math.max(24, fy - padV * 0.45);
      const lineBot = Math.min(vh - 20, fy + flowerH + padV * 0.35);
      const lineLeft = Math.max(24, fx - padH);
      const lineRight = Math.min(vw - 24, fx + flowerW + padH);

      drawGridLine(wx, lineTop, wx, lineBot, gAlpha);
      drawGridLine(wx + ww, lineTop, wx + ww, lineBot, gAlpha * 0.85);
      drawGridLine(lineLeft, wy, lineRight, wy, gAlpha);
      drawGridLine(lineLeft, wy + wh, lineRight, wy + wh, gAlpha * 0.85);

      // Tiny intersection corner ticks + crisp monospace coordinate decimal
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.72).toFixed(3)})`;
      ctx.fillRect(wx - 1.25, wy - 1.25, 2.5, 2.5);
      ctx.fillRect(wx + ww - 1.25, wy + wh - 1.25, 2.5, 2.5);

      ctx.font = '400 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.66).toFixed(3)})`;
      ctx.fillText(coordText, wx + 4, wy - 5);
    }

    // 2. Clipped Razor-Sharp Photographic Reveal Inside the Focus Box (with subtle lens zoom)
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    // Subtle dark editorial glass backing inside frame so sharp flower pops cleanly
    ctx.fillStyle = `rgba(7, 9, 15, ${(alpha * 0.26).toFixed(3)})`;
    ctx.fillRect(wx, wy, ww, wh);

    const cx = wx + ww * 0.5;
    const cy = wy + wh * 0.5;
    const drawW = flowerW * zoom;
    const drawH = flowerH * zoom;
    const drawX = cx - (cx - fx) * zoom;
    const drawY = cy - (cy - fy) * zoom;

    ctx.globalAlpha = Math.min(0.96, alpha * 0.96);
    ctx.drawImage(crispCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();

    // 3. Crisp 1px White Hairline Bounding Frame
    ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.62).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
  }

  let lastAt = 0;

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);

    // Pause completely when Hero is scrolled off-screen
    if (heroTrackEl) {
      const r = heroTrackEl.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) return;
    }

    const dt = Math.min(0.05, lastAt ? (now - lastAt) / 1000 : 0.016);
    lastAt = now;
    const t = now * 0.001;

    // Smooth Beat 1 (74% right — zero overlap with title) <-> Beat 2 (77% right) framing + gentle cursor parallax
    const targetFrac = vw <= 860 ? 0.52 : activeHeroBeat === 1 ? 0.77 : 0.74;
    curCenterXFrac += (targetFrac - curCenterXFrac) * Math.min(1, dt * 4.5);

    if (ptrInside) {
      if (smPtrX < -100) {
        smPtrX = ptrX;
        smPtrY = ptrY;
      } else {
        smPtrX += (ptrX - smPtrX) * Math.min(1, dt * 8);
        smPtrY += (ptrY - smPtrY) * Math.min(1, dt * 8);
      }
    }

    const normMouseX = ptrInside ? (smPtrX / Math.max(1, vw)) * 2 - 1 : 0;
    const normMouseY = ptrInside ? (smPtrY / Math.max(1, vh)) * 2 - 1 : 0;
    const parX = REDUCED_MOTION ? 0 : -normMouseX * 14;
    const parY = REDUCED_MOTION ? 0 : -normMouseY * 10;

    flowerX = vw * curCenterXFrac - flowerW * 0.5 + parX;
    const fy = flowerY + parY;

    ctx.clearRect(0, 0, vw, vh);

    // LAYER A: Soft Atmospheric Base Silhouette of DesignStudio.webp (Clear & unmistakable!)
    ctx.save();
    ctx.globalAlpha = 0.44;
    ctx.drawImage(crispCanvas, flowerX, fy, flowerW, flowerH);
    ctx.restore();

    // LAYER B: Ambient Void Dust Specks
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const dv = REDUCED_MOTION ? d.v : (d.v - t * d.speed + 2) % 1.15 - 0.05;
      const dx = flowerX + d.u * flowerW + Math.sin(t * 0.6 + d.phase) * 8;
      const dy = fy + dv * flowerH;
      const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + d.phase);
      ctx.fillStyle = `rgba(255,255,255,${(d.alpha * tw).toFixed(3)})`;
      ctx.fillRect(dx, dy, d.size, d.size);
    }

    // LAYER C: Color-Sampled Organic Particle Cloud + Vertical Pixel-Stretch Wisps
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const wave = REDUCED_MOTION
        ? 0.25
        : 0.5 + 0.5 * Math.sin(t * p.speed + p.phase + p.u * 7.2 - p.v * 4.5);
      // Erosion intensity: parts stay anchored while active waves dissolve outward into wisps
      const erode = Math.pow(wave, 2.2);

      const px = flowerX + p.u * flowerW + p.driftX * erode;
      const py = fy + p.v * flowerH + p.driftY * erode;
      const alpha = p.baseA * (0.28 + (1 - erode * 0.45) * 0.56);

      ctx.fillStyle = `rgba(${p.rgb},${alpha.toFixed(3)})`;
      if (p.streakH > 0 && erode > 0.28) {
        const h = p.streakH * erode;
        ctx.fillRect(px, py - h * 0.5, p.size * 0.85, h);
      } else {
        ctx.fillRect(px, py, p.size, p.size);
      }
    }

    // LAYER D: 7 Autonomous Shifting Crisp Hairline Focus Windows + Architectural Axis Lines
    for (let i = 0; i < windows.length; i++) {
      const w = windows[i];
      if (!REDUCED_MOTION) {
        w.age += dt;
        if (w.age >= w.maxLife) {
          retargetWindow(w, i);
        }
        const ease = Math.min(1, dt * 1.65);
        w.u += (w.tu - w.u) * ease;
        w.v += (w.tv - w.v) * ease;
        w.w += (w.tw - w.w) * ease;
        w.h += (w.th - w.h) * ease;
      }

      const lifeFrac = w.age / w.maxLife;
      const fadeIn = Math.min(1, lifeFrac / 0.18);
      const fadeOut = Math.min(1, (1 - lifeFrac) / 0.22);
      const env = REDUCED_MOTION ? 0.85 : Math.max(0, Math.min(fadeIn, fadeOut));

      const wx = flowerX + w.u * flowerW;
      const wy = fy + w.v * flowerH;
      const ww = w.w * flowerW;
      const wh = w.h * flowerH;

      drawCrispFocusWindow(wx, wy, ww, wh, w.zoom, env, flowerX, fy, w.coord, w.hasGrid);
    }

    // LAYER E: Compact Interactive Cursor Scanner Focus Window when Hovering Over the Flower
    if (ptrInside && !REDUCED_MOTION) {
      const inFlowerX = smPtrX > flowerX - 40 && smPtrX < flowerX + flowerW + 40;
      const inFlowerY = smPtrY > fy - 40 && smPtrY < fy + flowerH + 40;
      if (inFlowerX && inFlowerY) {
        const cw = Math.max(42, flowerW * 0.062);
        const ch = Math.max(42, flowerH * 0.062);
        const cx = smPtrX - cw * 0.5;
        const cy = smPtrY - ch * 0.5;
        const liveCoord = `${((smPtrX - flowerX) / Math.max(1, flowerW)).toFixed(2)}`;
        drawCrispFocusWindow(cx, cy, cw, ch, 1.09, 0.92, flowerX, fy, liveCoord, true);
      }
    }
  }

  img.onload = () => {
    sampleFlowerPixels();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(renderFrame);
  };
  return {
    setBeatTarget(beatIdx) { activeHeroBeat = beatIdx; },
    destroy() {
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerleave', onPtrLeave);
      window.removeEventListener('resize', resizeCanvas);
    },
  };
}

