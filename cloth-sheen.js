/* Sareal618 marketing site: woven-cloth fabric with an invisible rolling ball.
   Fine pointers only; off for reduced motion. The loop sleeps once the cloth settles. */
(() => {
  'use strict';
  if (window.__clothSheen) return;
  window.__clothSheen = true;
  const fine = window.matchMedia('(pointer: fine)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return;

  const SPACING = 26;   // px between threads
  const STEP = 7;       // px sampling along each thread
  const SIGMA = 105;    // dome width of the ball's push
  const FADE0 = 300;    // px where the fade toward flat begins
  const FAR = 620;      // px beyond which the cloth is flat
  const PUSH = 11;      // keeps peak displacement around 2-3px      // px, strength of the outward displacement
  const HS = 30;        // px of dome height represented by h = 1
  const BUCKETS = 12;

  const canvas = document.createElement('canvas');
  canvas.id = 'cloth-sheen';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const mount = () => { if (!canvas.isConnected && document.body) document.body.appendChild(canvas); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });

  let W = 0, H = 0, cols = 0, rows = 0, vN = 0, hN = 0;
  let warpXY, weftXY, warpG, weftG;

  // Invisible ball: spring toward the pointer with damping, so it rolls with weight.
  const ball = { x: -9999, y: -9999, vx: 0, vy: 0, tx: -9999, ty: -9999, amp: 0, seen: false };
  let lastMove = -1e9, raf = 0, lastT = 0, phase = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / SPACING) + 1;
    rows = Math.ceil(H / SPACING) + 1;
    vN = Math.ceil(H / STEP) + 1;
    hN = Math.ceil(W / STEP) + 1;
    warpXY = new Float32Array(cols * vN * 2); warpG = new Float32Array(cols * vN * 2);
    weftXY = new Float32Array(rows * hN * 2); weftG = new Float32Array(rows * hN * 2);
    draw();
  }

  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    ball.tx = e.clientX; ball.ty = e.clientY;
    if (!ball.seen) { ball.x = ball.tx; ball.y = ball.ty; ball.seen = true; }
    lastMove = performance.now();
    kick();
  }
  function onLeave() { lastMove = -1e9; kick(); }
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onLeave, { passive: true });
  window.addEventListener('blur', onLeave);
  window.addEventListener('resize', resize, { passive: true });

  // Warm light from the upper left, slightly toward the viewer.
  const norm = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
  const L = norm([-0.45, -0.55, 0.70]);
  const HV = norm([L[0], L[1], L[2] + 1]);

  // Cloth height: dome lifted by the ball under the fabric, plus a trailing wake ripple.
  function height(x, y, speed, dirx, diry) {
    const dx = x - ball.x, dy = y - ball.y;
    const r2 = dx * dx + dy * dy;
    if (r2 > FAR * FAR) return 0;
    // smooth fade to flat well before FAR, so no edge ever shows
    const rr = Math.sqrt(r2);
    const fade = rr <= FADE0 ? 1 : 1 - smooth((rr - FADE0) / (FAR - FADE0));
    let h = Math.exp(-r2 / (2 * SIGMA * SIGMA));
    if (speed > 0.4) {
      const behind = -(dx * dirx + dy * diry);
      if (behind > 0) {
        const side = -dx * diry + dy * dirx;
        const env = Math.exp(-behind / 140) * Math.exp(-(side * side) / (2 * 80 * 80));
        // onset eases the ripple in from zero at the ball, so the cloth never tears along the wake front
        const onset = smooth(behind / 70);
        h += 0.22 * Math.min(1, speed / 12) * env * onset * Math.sin(behind / 16 - phase);
      }
    }
    return h * ball.amp * fade;
  }
  const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  const paths = () => Array.from({ length: BUCKETS }, () => new Path2D());

  function draw() {
    if (!warpXY) return;
    ctx.clearRect(0, 0, W, H);
    const speed = Math.hypot(ball.vx, ball.vy);
    const dirx = speed > 0.01 ? ball.vx / speed : 0, diry = speed > 0.01 ? ball.vy / speed : 0;
    const active = ball.amp > 0.003 && ball.seen;
    const e = 2;

    const sample = (x0, y0) => {
      if (!active) return null;
      const dx = x0 - ball.x, dy = y0 - ball.y;
      if (dx * dx + dy * dy > FAR * FAR) return null;
      const gx = (height(x0 + e, y0, speed, dirx, diry) - height(x0 - e, y0, speed, dirx, diry)) / (2 * e);
      const gy = (height(x0, y0 + e, speed, dirx, diry) - height(x0, y0 - e, speed, dirx, diry)) / (2 * e);
      return [gx, gy];
    };

    // Warp threads (vertical)
    for (let c = 0; c < cols; c++) {
      const x0 = c * SPACING;
      for (let j = 0; j < vN; j++) {
        const y0 = j * STEP, i = c * vN + j;
        const g = sample(x0, y0);
        warpG[i * 2] = g ? g[0] : 0; warpG[i * 2 + 1] = g ? g[1] : 0;
        warpXY[i * 2] = g ? x0 - g[0] * HS * PUSH : x0;     // radially outward from the dome
        warpXY[i * 2 + 1] = g ? y0 - g[1] * HS * PUSH : y0;
      }
    }
    // Weft threads (horizontal)
    for (let r = 0; r < rows; r++) {
      const y0 = r * SPACING;
      for (let j = 0; j < hN; j++) {
        const x0 = j * STEP, i = r * hN + j;
        const g = sample(x0, y0);
        weftG[i * 2] = g ? g[0] : 0; weftG[i * 2 + 1] = g ? g[1] : 0;
        weftXY[i * 2] = g ? x0 - g[0] * HS * PUSH : x0;
        weftXY[i * 2 + 1] = g ? y0 - g[1] * HS * PUSH : y0;
      }
    }

    const warpP = paths(), weftP = paths(), warpHi = paths(), weftHi = paths();
    const bucket = (lit, tilt) => Math.max(0, Math.min(BUCKETS - 1, Math.round((0.5 + lit * 0.5 + tilt * 0.1) * (BUCKETS - 1))));

    for (let c = 0; c < cols; c++) {
      for (let j = 0; j < vN - 1; j++) {
        const a = c * vN + j, b = a + 1;
        const gx = (warpG[a * 2] + warpG[b * 2]) * 0.5 * HS, gy = (warpG[a * 2 + 1] + warpG[b * 2 + 1]) * 0.5 * HS;
        // thread tangent lifted by the slope along the thread; normal from both slopes
        const tl = Math.hypot(1, gy); const tx = 0, ty = 1 / tl, tz = gy / tl;
        const nn = Math.hypot(gx, gy, 1); const nx = -gx / nn, ny = -gy / nn, nz = 1 / nn;
        const tdoth = tx * HV[0] + ty * HV[1] + tz * HV[2];
        const spec = Math.pow(Math.sqrt(Math.max(0, 1 - tdoth * tdoth)), 22);
        const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        const k = bucket((diff - L[2]) * 2.4, Math.min(1, Math.hypot(gx, gy) * 1.5));
        warpP[k].moveTo(warpXY[a * 2], warpXY[a * 2 + 1]); warpP[k].lineTo(warpXY[b * 2], warpXY[b * 2 + 1]);
        if (spec > 0.06 && ball.amp > 0.01) {
          const s = Math.min(BUCKETS - 1, Math.round(spec * (BUCKETS - 1)));
          warpHi[s].moveTo(warpXY[a * 2], warpXY[a * 2 + 1]); warpHi[s].lineTo(warpXY[b * 2], warpXY[b * 2 + 1]);
        }
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let j = 0; j < hN - 1; j++) {
        const a = r * hN + j, b = a + 1;
        const gx = (weftG[a * 2] + weftG[b * 2]) * 0.5 * HS, gy = (weftG[a * 2 + 1] + weftG[b * 2 + 1]) * 0.5 * HS;
        const tl = Math.hypot(1, gx); const tx = 1 / tl, ty = 0, tz = gx / tl;
        const nn = Math.hypot(gx, gy, 1); const nx = -gx / nn, ny = -gy / nn, nz = 1 / nn;
        const tdoth = tx * HV[0] + ty * HV[1] + tz * HV[2];
        const spec = Math.pow(Math.sqrt(Math.max(0, 1 - tdoth * tdoth)), 22);
        const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        const k = bucket((diff - L[2]) * 2.4, Math.min(1, Math.hypot(gx, gy) * 1.5));
        weftP[k].moveTo(weftXY[a * 2], weftXY[a * 2 + 1]); weftP[k].lineTo(weftXY[b * 2], weftXY[b * 2 + 1]);
        if (spec > 0.06 && ball.amp > 0.01) {
          const s = Math.min(BUCKETS - 1, Math.round(spec * (BUCKETS - 1)));
          weftHi[s].moveTo(weftXY[a * 2], weftXY[a * 2 + 1]); weftHi[s].lineTo(weftXY[b * 2], weftXY[b * 2 + 1]);
        }
      }
    }

    ctx.lineCap = 'butt';
    ctx.lineWidth = 0.75;
    for (let i = 0; i < BUCKETS; i++) {
      const t = i / (BUCKETS - 1); // 0 = shadowed slope, 1 = lit slope
      const shade = (0.5 - t) * 2;  // +1 fully shadowed, -1 fully lit
      // warp: pine thread, darker in shadow
      ctx.strokeStyle = 'rgba(62,92,78,' + (0.045 + Math.max(0, shade) * 0.025).toFixed(3) + ')';
      ctx.stroke(warpP[i]);
      // weft: timber thread, crossing the warp
      ctx.strokeStyle = 'rgba(122,99,78,' + (0.055 + Math.max(0, shade) * 0.025).toFixed(3) + ')';
      ctx.stroke(weftP[i]);
    }
    // Sheen on the curved weave: warp catches a deep pine glint, weft a warm hearth-gold glint.
    ctx.lineWidth = 1;
    for (let i = 0; i < BUCKETS; i++) {
      const s = (i / (BUCKETS - 1)) * Math.min(1, ball.amp * 1.4);
      ctx.strokeStyle = 'rgba(49,89,74,' + (s * 0.16).toFixed(3) + ')';
      ctx.stroke(warpHi[i]);
      ctx.strokeStyle = 'rgba(160,118,52,' + (s * 0.20).toFixed(3) + ')';
      ctx.stroke(weftHi[i]);
    }
  }

  function step(now) {
    raf = 0;
    const dt = Math.min(2, (now - (lastT || now - 16.667)) / 16.667);
    lastT = now;
    phase += 0.12 * dt;
    // spring-damper follow
    ball.vx += (ball.tx - ball.x) * 0.09 * dt;
    ball.vy += (ball.ty - ball.y) * 0.09 * dt;
    const damp = Math.pow(0.78, dt);
    ball.vx *= damp; ball.vy *= damp;
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;

    const movingRecently = now - lastMove < 160;
    const target = movingRecently ? 1 : 0;
    const rate = target > ball.amp ? 0.14 : 0.03; // lifts quickly, relaxes slowly like cloth tension
    ball.amp += (target - ball.amp) * (1 - Math.pow(1 - rate, dt));

    const settled = !movingRecently && ball.amp < 0.004 && Math.hypot(ball.vx, ball.vy) < 0.02;
    if (settled) ball.amp = 0;
    draw();
    if (settled) { lastT = 0; return; } // sleep until the next pointer move
    raf = requestAnimationFrame(step);
  }
  function kick() {
    if (!raf && !document.hidden && ball.seen) { lastT = 0; raf = requestAnimationFrame(step); }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else kick();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) { if (raf) cancelAnimationFrame(raf); raf = 0; canvas.remove(); }
  });

  resize();
  window.__clothSheenState = () => ({ running: !!raf, amp: +ball.amp.toFixed(4), x: Math.round(ball.x), y: Math.round(ball.y) });
})();
