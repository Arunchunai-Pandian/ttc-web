/**
 * Builds the exact official TTC Outline Glyph (2x2 circles + 2x2 diagonal arrows)
 * as a crisp high-res CanvasTexture mounted physically BEHIND the 39 3D fish.
 */
export function makeGlyphCanvas() {
  const cw = 2048;
  const ch = 1024;
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");

  // Map SVG viewBox(608 485 502 246) cleanly into 2048x1024
  ctx.save();
  const scale = Math.min((cw - 120) / 502, (ch - 80) / 246);
  const ox = (cw - 502 * scale) / 2 - 608 * scale;
  const oy = (ch - 246 * scale) / 2 - 485 * scale;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  ctx.strokeStyle = "rgba(166, 224, 255, 1.0)";
  ctx.lineWidth = 1.65;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const circles = [
    [668.89, 546.03, 57.75],
    [789.42, 546.03, 57.75],
    [668.89, 669.13, 57.75],
    [789.42, 669.13, 57.75],
  ];
  circles.forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const paths = [
    "M970.64,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.48l-79.83,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.85,2.88,6.73,2.88s4.81-.96,6.74-2.88l79.82-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.62-3.84,9.62-9.61v-86.56C980.26,492.13,976.41,488.28,970.64,488.28",
    "M970.64,611.47h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.62,9.62,9.62h63.48l-79.83,79.83c-3.85,3.84-3.85,9.61,0,13.46,1.92,1.93,3.85,2.89,6.73,2.89s4.81-.96,6.74-2.89l79.82-79.83v63.48c0,5.77,3.85,9.62,9.62,9.62s9.62-3.85,9.62-9.62v-86.56C980.26,615.32,976.41,611.47,970.64,611.47",
    "M1095.36,488.28h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.61,9.62,9.61h63.47l-79.82,79.83c-3.85,3.85-3.85,9.62,0,13.47,1.92,1.92,3.84,2.88,6.73,2.88s4.81-.96,6.73-2.88l79.83-79.83v63.48c0,5.77,3.85,9.61,9.62,9.61s9.61-3.84,9.61-9.61v-86.56C1104.97,492.13,1101.13,488.28,1095.36,488.28",
    "M1095.36,611.47h-86.56c-5.77,0-9.62,3.85-9.62,9.62s3.85,9.62,9.62,9.62h63.47l-79.82,79.83c-3.85,3.84-3.85,9.61,0,13.46,1.92,1.93,3.84,2.89,6.73,2.89s4.81-.96,6.73-2.89l79.83-79.83v63.48c0,5.77,3.85,9.62,9.62,9.62s9.61-3.85,9.61-9.62v-86.56C1104.97,615.32,1101.13,611.47,1095.36,611.47",
  ];
  paths.forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.restore();

  return c;
}

// Project the 11.2-unit plane to the subject depth and reserve room for camera drift.
export function glyphScaleForView({ phone, W }) {
  const projectedWidth = (11.2 * 13) / 16.8;
  return 0.8 * (phone ? Math.min(0.79, (W * 0.83) / projectedWidth) : 1);
}

/**
 * Biological Jellyfish Swimming Controller (Restored from Original aurora-jellyfish.js)
 * ------------------------------------------------------------------------------------
 * - Bell steers its nose smoothly toward the target (`desired = atan2(dx, dy)`),
 *   propelling strictly FORWARD along its heading axis on each rhythmic bell contraction
 *   (eliminating straight-line "ghostly flying"!).
 * - When resting, glides in a serene buoyant underwater figure-eight with gentle sway.
 */
export function createJellyGuide(host, reduced) {
  const water = host.querySelector(".jelly-water");
  const handle = host.querySelector(".jelly-handle");
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const smoothstep = (x, e0, e1) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const relax = (hz, dt) => 1 - Math.exp(-hz * dt);

  const restBaseHeading = 0.14;
  const swim = {
    x: 0,
    y: 0,
    heading: restBaseHeading,
    spin: 0,
    speed: 0,
    phase: 0.78,
    rate: 0.39,
    waveFreq: 0.39,
    strength: 0.76,
    effort: 0,
    squeeze: 0,
    clock: 0,
  };

  let mode = "rest";
  let active = null;
  let hover = false;
  let cue = 0;
  let reaction = 0;
  let linger = 0;
  let settling = 0;
  let restingHeading = restBaseHeading;
  let turnDirection = 1;
  let enabled = false;
  let vx = 0;
  let vy = 0;
  let tx = 0;
  let ty = 0;
  let x0 = 0;
  let y0 = 0;
  let minX = -3;
  let maxX = 3;
  let minY = -3;
  let maxY = 3;
  let unit = 1;
  let oldW = 0;
  let oldH = 0;

  function goHome(urgent = false) {
    active = null;
    hover = false;
    water?.classList.remove("is-guiding");
    if (reduced) {
      swim.x = 0;
      swim.y = 0;
      mode = "rest";
      return;
    }
    mode = "return";
    tx = 0;
    ty = 0;
    reaction = urgent ? 0.02 : 0.08;
    if (urgent) cue = 0.6;
  }

  function aim(x, y) {
    tx = clamp(x, minX + 0.8, maxX - 0.8);
    ty = clamp(y, minY + 0.8, maxY - 0.8);
    if (reduced) {
      swim.x = tx;
      swim.y = ty;
      return;
    }
    if (mode !== "swim") {
      reaction = mode === "coast" ? 0.05 : 0.1;
      cue = 0.65;
    }
    mode = "swim";
  }

  function locate(e) {
    const rect = host.getBoundingClientRect();
    const x = (e.clientX - rect.left - x0) / Math.max(1, unit);
    const y = (y0 - e.clientY + rect.top) / Math.max(1, unit);
    aim(x, y);
  }

  function settle() {
    restingHeading = swim.heading;
    settling = 0;
    if (mode === "return") {
      mode = "rest";
    } else {
      mode = "coast";
      linger = 3.2;
    }
  }

  for (const el of [water, handle]) {
    if (!el) continue;
    el.addEventListener("pointerdown", (e) => {
      if (!enabled || active !== null || !e.isPrimary || e.button !== 0) return;
      active = e.pointerId;
      try {
        el.setPointerCapture(active);
      } catch {}
      water?.classList.add("is-guiding");
      cue = 0.68;
      locate(e);
    });
    el.addEventListener("pointermove", (e) => {
      if (active === e.pointerId) locate(e);
    });
    el.addEventListener("pointerup", (e) => {
      if (active !== e.pointerId) return;
      locate(e);
      active = null;
      linger = 3.2;
      water?.classList.remove("is-guiding");
    });
    for (const name of ["pointercancel", "lostpointercapture"]) {
      el.addEventListener(name, (e) => {
        if (active === e.pointerId) goHome(false);
      });
    }
  }

  handle?.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !hover) {
      hover = true;
      cue = Math.max(cue, 0.42);
    }
  });
  handle?.addEventListener("pointerleave", () => {
    hover = false;
  });
  handle?.addEventListener("click", (e) => {
    if (e.detail === 0) cue = 0.9;
  });
  handle?.addEventListener("keydown", (e) => {
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    const from = mode === "swim";
    aim((from ? tx : swim.x) + delta[0] * 0.9, (from ? ty : swim.y) + delta[1] * 0.9);
  });
  window.addEventListener("keydown", (e) => {
    if (enabled && e.key === "Escape") goHome(true);
  });
  window.addEventListener("blur", () => {
    active = null;
    water?.classList.remove("is-guiding");
  });

  function stepBiological(t, dt) {
    swim.clock += dt;
    reaction = Math.max(0, reaction - dt);
    cue = Math.max(0, cue - dt);

    if (mode === "coast" && active === null && (linger -= dt) <= 0) {
      goHome(false);
    }

    const navigating = mode === "swim" || mode === "return";
    const dx = tx - swim.x;
    const dy = ty - swim.y;
    const dist = Math.hypot(dx, dy);
    const near = mode === "return" ? 0.36 : 0.32;
    if (navigating && dist < near && active === null) settle();

    const swimming = (mode === "swim" || mode === "return") && reaction === 0;
    settling += dt;

    let desired = swim.heading;
    if (swimming) {
      desired = Math.atan2(dx, dy);
    } else if (mode === "rest") {
      desired = restBaseHeading + 0.075 * Math.sin(0.56 * t);
    } else if (mode === "coast") {
      desired = restingHeading + 0.08 * Math.sin(settling * 1.15);
    }

    let error = wrap(desired - swim.heading);
    if (Math.abs(error) > 2.99) error = Math.abs(error) * turnDirection;
    else if (Math.abs(error) > 0.09) turnDirection = Math.sign(error);

    const oldHeading = swim.heading;
    const torque = 0.78 + 0.28 * smoothstep(swim.phase, 0.04, 0.34) * (1 - smoothstep(swim.phase, 0.34, 0.86));
    const limit = (swimming ? 1.28 : 0.76) * torque;
    const desiredSpin = clamp(1.85 * error, -limit, limit);
    swim.spin += (desiredSpin - swim.spin) * relax(3.4, dt);
    swim.heading += swim.spin * dt;

    const ax = Math.sin(swim.heading);
    const ay = Math.cos(swim.heading);

    // Smooth continuous propulsion strictly along bell axis (zero sideways ghost gliding!)
    const alignment = swimming ? smoothstep(Math.cos(wrap(desired - swim.heading)), 0.08, 0.96) : 0;
    const closing = vx * ax + vy * ay;
    const remaining = dist - 0.65 * Math.max(0, closing);
    const power = alignment * smoothstep(remaining, 0.03, 1.35);
    const effort = swimming ? Math.max(power, Math.min(0.65, Math.abs(error) * 0.45)) : hover ? 0.1 : 0;

    const targetRate = 0.39 + 0.19 * effort + (cue > 0 ? 0.05 : 0);
    swim.rate += (targetRate - swim.rate) * relax(1.8, dt);
    swim.waveFreq += (swim.rate - swim.waveFreq) * relax(1.1, dt);
    swim.phase = (swim.phase + swim.rate * dt) % 1;
    swim.strength += (0.76 + 0.28 * effort + (cue > 0 ? 0.08 : 0) - swim.strength) * relax(3.2, dt);

    const squeeze = smoothstep(swim.phase, 0, 0.28) * (1 - smoothstep(swim.phase, 0.28, 0.9));
    const jet = Math.sin(Math.PI * clamp((swim.phase - 0.05) / 0.36, 0, 1)) ** 2;
    const recovery = 0.22 * Math.sin(Math.PI * clamp((swim.phase - 0.38) / 0.44, 0, 1)) ** 2;
    const glideBias = 0.28 * power;
    const push = (jet + recovery + glideBias) * (5.4 * power + 0.62 * swim.strength);

    vx += ax * (push - 0.14 * swim.strength) * dt;
    vy += ay * (push - 0.14 * swim.strength) * dt;
    const speedNow = Math.hypot(vx, vy);
    const drag = Math.exp(-(1.32 + 0.28 * speedNow) * dt);
    vx *= drag;
    vy *= drag;
    swim.x += vx * dt;
    swim.y += vy * dt;

    const pivot = swimming ? 0.22 * smoothstep(dist, 0.3, 1.08) : 0.11;
    swim.x += pivot * (ax - Math.sin(oldHeading));
    swim.y += pivot * (ay - Math.cos(oldHeading));

    if (mode === "rest") {
      // Gentle living figure-eight sanctuary drift
      const driftX = 0.22 * Math.sin(0.42 * t);
      const driftY = 0.16 * Math.cos(0.36 * t);
      swim.x += (driftX - swim.x) * dt * 0.62;
      swim.y += (driftY - swim.y) * dt * 0.62;
    }

    swim.speed = Math.hypot(vx, vy);
    swim.effort = effort;
    swim.squeeze = squeeze;
  }

  function advance(t, dt, L, on) {
    const { w, h, phone, k, W, H } = L;
    if (enabled && !on) goHome(false);
    enabled = on;

    if (w !== oldW || h !== oldH) {
      oldW = w;
      oldH = h;
      unit = k;
      const factor = phone ? Math.min(0.98, H * 0.057) : 1;
      x0 = w * L.ax + 0.14 * k;
      y0 = h * L.ay - (phone ? h * 0.095 : 1.12 * k);
      minX = -x0 / k;
      maxX = W - x0 / k;
      minY = y0 / k - H;
      maxY = y0 / k;
      tx = clamp(tx, minX + 0.8, maxX - 0.8);
      ty = clamp(ty, minY + 0.8, maxY - 0.8);
      if (handle) {
        handle.style.width = `${(2.48 * k * factor).toFixed(1)}px`;
        handle.style.height = `${(1.58 * k * factor).toFixed(1)}px`;
      }
    }

    if (!reduced && dt > 0) {
      let rem = clamp(dt, 0, 0.05);
      while (rem > 0) {
        const s = Math.min(rem, 1 / 120);
        stepBiological(t, s);
        rem -= s;
      }
    }

    swim.x = clamp(swim.x, minX + 0.7, maxX - 0.7);
    swim.y = clamp(swim.y, minY + 0.7, maxY - 0.7);

    if (on && handle) {
      const cx = x0 + k * swim.x;
      const cy = y0 - k * swim.y;
      handle.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0) translate(-50%,-50%)`;
    }
    return swim;
  }

  return { advance };
}
