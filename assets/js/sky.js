/* ══════════════════════════════════════════════════════════════
   NYSky — canvas night sky: stars, shooting stars, dust,
   heart fireworks + cursor glow.
   ══════════════════════════════════════════════════════════════ */
window.NYSky = (function () {
  "use strict";

  const canvas = document.getElementById("sky");
  const ctx = canvas.getContext("2d");
  const glowEl = document.getElementById("cursorGlow");
  const TAU = Math.PI * 2;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const COLORS = {
    gold: "#ffe3ae",
    rose: "#ff9ec4",
    violet: "#c3adff",
    cream: "#fff6ea",
    white: "#ffffff",
    pink: "#ff7eb3",
    peach: "#ffc9a1",
  };

  const PALETTES = [
    [COLORS.gold, COLORS.rose, COLORS.cream, COLORS.white],
    [COLORS.violet, COLORS.rose, COLORS.peach, COLORS.white],
    [COLORS.gold, "#ffb0c8", "#fff0d8", COLORS.white],
    [COLORS.rose, COLORS.violet, COLORS.gold, COLORS.white],
    [COLORS.pink, COLORS.gold, COLORS.cream],
  ];

  let W = 0;
  let H = 0;
  let DPR = 1;
  let stars = [];
  let shooters = [];
  let particles = [];
  let nextShoot = 2.4;
  let lastTime = 0;
  let resizeTimer = null;

  // cursor light state
  let glowX = window.innerWidth / 2;
  let glowY = window.innerHeight / 2;
  let targetX = glowX;
  let targetY = glowY;
  let lastTrailX = 0;
  let lastTrailY = 0;
  let hasTrail = false;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ───────────── Stars ───────────── */

  function buildStars() {
    const count = clamp(Math.round((W * H) / 8200), 70, 240);
    const tints = ["#fff7ea", "#ffe6c7", "#ffd7e8", "#e3dcff", "#ffffff"];
    stars = [];
    for (let i = 0; i < count; i++) {
      const layer = Math.random();
      const big = layer > 0.9;
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: big ? rand(1.45, 2.1) : rand(0.35, 1.15),
        base: rand(0.28, 0.9),
        speed: rand(0.35, 1.5),
        phase: rand(0, TAU),
        drift: rand(0.5, 1.9) * (0.4 + layer * 0.6),
        color: pick(tints),
        big: big,
      });
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildStars();
  }

  /* ───────────── Particles ───────────── */

  function pushParticle(p) {
    if (particles.length > 1100) particles.splice(0, 120);
    particles.push(p);
  }

  function spawnSparkle(x, y) {
    const pal = pick(PALETTES);
    pushParticle({
      x: x + rand(-3, 3),
      y: y + rand(-3, 3),
      vx: rand(-0.55, 0.55),
      vy: rand(-0.55, 0.25),
      life: rand(0.55, 1.15),
      maxLife: 1.15,
      size: rand(0.8, 2.2),
      color: pick(pal),
      drag: 0.955,
      gravity: -0.006,
      twinkle: true,
      kind: "spark",
    });
  }

  function spawnBurst(x, y, count, power, opts) {
    opts = opts || {};
    const colors = opts.colors || pick(PALETTES);
    const n = Math.round(count || 14);
    const pw = power || 4;
    const gravity = opts.gravity !== undefined ? opts.gravity : 0.012;
    for (let i = 0; i < n; i++) {
      const angle = rand(0, TAU);
      const speed = Math.pow(Math.random(), 0.65) * pw + 0.35;
      const life = rand(0.65, 1.35);
      pushParticle({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: life,
        maxLife: life,
        size: rand(1, 2.7),
        color: pick(colors),
        drag: 0.935,
        gravity: gravity,
        twinkle: Math.random() < 0.6,
        kind: "spark",
      });
    }
  }

  function spawnFirework(x, y, kind) {
    const palette = pick(PALETTES);
    const heart = kind === "heart";

    if (heart) {
      const n = 88;
      const scale = rand(0.31, 0.37);
      for (let i = 0; i < n; i++) {
        const t = (i / n) * TAU + rand(-0.025, 0.025);
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const s = scale * rand(0.9, 1.1);
        const life = rand(2.1, 3.1);
        pushParticle({
          x: x + rand(-4, 4),
          y: y + rand(-4, 4),
          vx: hx * s,
          vy: -hy * s,
          life: life,
          maxLife: life,
          size: rand(1.4, 2.6),
          color: pick(palette),
          drag: 0.981,
          gravity: 0.017,
          twinkle: true,
          kind: "firework",
        });
      }
      return;
    }

    const n = kind === "crown" ? 110 : 86;
    const base = rand(2.5, 3.7);
    const tints = palette.concat([COLORS.white]);
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * TAU + rand(-0.05, 0.05);
      const speed = base * rand(0.72, 1.18);
      const life = rand(1.5, 2.7);
      pushParticle({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: life,
        maxLife: life,
        size: rand(1.2, 2.5),
        color: pick(tints),
        drag: 0.981,
        gravity: rand(0.014, 0.024),
        twinkle: Math.random() < 0.75,
        kind: "firework",
      });
    }
  }

  function fireworksShow() {
    if (reduceMotion) return;
    const bursts = [
      { t: 0, x: rand(0.2, 0.32), y: rand(0.2, 0.32), kind: "ring" },
      { t: 230, x: rand(0.68, 0.82), y: rand(0.18, 0.3), kind: "ring" },
      { t: 480, x: 0.5, y: 0.32, kind: "heart" },
      { t: 760, x: rand(0.16, 0.3), y: rand(0.38, 0.5), kind: "ring" },
      { t: 1000, x: rand(0.7, 0.86), y: rand(0.36, 0.5), kind: "crown" },
      { t: 1380, x: rand(0.4, 0.6), y: rand(0.16, 0.26), kind: "heart" },
      { t: 1750, x: rand(0.3, 0.7), y: rand(0.24, 0.4), kind: "ring" },
    ];
    bursts.forEach((b) => {
      window.setTimeout(() => {
        const x = W * b.x;
        const y = H * b.y;
        spawnFirework(x, y, b.kind);
        if (b.kind === "heart") {
          window.setTimeout(() => spawnFirework(x, y, "ring"), 90);
        }
      }, b.t);
    });
  }

  function spawnShootingStar(opts) {
    opts = opts || {};
    const angle = opts.angle !== undefined ? opts.angle : rand(0.36, 0.62);
    const scale = 0.65 + Math.min(1, W / 1440) * 0.35;
    const speed = (opts.speed || rand(640, 940)) * scale;
    const life = opts.life || rand(1.05, 1.65);
    shooters.push({
      x: opts.x !== undefined ? opts.x : rand(-0.08 * W, 0.62 * W),
      y: opts.y !== undefined ? opts.y : rand(0.04 * H, 0.44 * H),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: life,
      maxLife: life,
      len: opts.len || rand(0.11, 0.18),
      width: opts.width || rand(1.5, 2.4),
      color: opts.color || "#fff4df",
    });
  }

  /* ───────────── Drawing ───────────── */

  function drawStars(time) {
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.62 + 0.38 * Math.sin(time * s.speed + s.phase);
      ctx.globalAlpha = clamp(s.base * tw + 0.05, 0, 1);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
      if (s.big) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 0.7;
        const l = s.r * 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x - l, s.y);
        ctx.lineTo(s.x + l, s.y);
        ctx.moveTo(s.x, s.y - l);
        ctx.lineTo(s.x, s.y + l);
        ctx.stroke();
      }
    }
  }

  function drawShooters(dt) {
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.life -= dt;
      if (sh.life <= 0 || sh.x > W + 180 || sh.y > H + 180) {
        shooters.splice(i, 1);
        continue;
      }
      const tailX = sh.x - sh.vx * sh.len;
      const tailY = sh.y - sh.vy * sh.len;
      const alpha = Math.min(1, sh.life * 2.4) * (0.55 + 0.45 * Math.sin(sh.life * 26) ** 2);
      const grad = ctx.createLinearGradient(tailX, tailY, sh.x, sh.y);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.55, "rgba(255,215,180,0.35)");
      grad.addColorStop(1, sh.color);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = sh.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(sh.x, sh.y);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.width * 0.85, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, sh.width * 3.2, 0, TAU);
      ctx.fill();
    }
  }

  function drawParticles(dt) {
    const dragStep = (drag, k) => Math.pow(drag, k);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const k = dt * 60;
      p.vx *= dragStep(p.drag, k);
      p.vy = p.vy * dragStep(p.drag, k) + p.gravity * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 60) {
        particles.splice(i, 1);
        continue;
      }
      const lifeRatio = clamp(p.life / p.maxLife, 0, 1);
      let alpha = Math.pow(lifeRatio, 0.7);
      if (p.twinkle) alpha *= 0.55 + 0.45 * Math.sin(p.life * 34 + p.x * 0.05) ** 2;
      ctx.globalAlpha = clamp(alpha, 0, 1);

      if (p.kind === "firework") {
        const tail = 2.4;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.85;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * tail, p.y - p.vy * tail);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
        if (p.size > 1.65) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.6;
          const l = p.size * 2.4;
          ctx.beginPath();
          ctx.moveTo(p.x - l, p.y);
          ctx.lineTo(p.x + l, p.y);
          ctx.moveTo(p.x, p.y - l);
          ctx.lineTo(p.x, p.y + l);
          ctx.stroke();
        }
      }
    }
  }

  /* ───────────── Main loop ───────────── */

  function frame(now) {
    window.requestAnimationFrame(frame);
    if (document.hidden) {
      lastTime = now;
      return;
    }
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const time = now / 1000;

    // cursor light follows smoothly
    if (glowEl) {
      glowX += (targetX - glowX) * 0.12;
      glowY += (targetY - glowY) * 0.12;
      glowEl.style.transform = "translate3d(" + glowX.toFixed(1) + "px," + glowY.toFixed(1) + "px,0)";
    }

    // gentle star drift + wrap
    if (!reduceMotion) {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.drift * dt;
        if (s.y > H + 4) {
          s.y = -4;
          s.x = Math.random() * W;
        }
      }
      nextShoot -= dt;
      if (nextShoot <= 0) {
        if (shooters.length < 2) spawnShootingStar();
        nextShoot = rand(2.8, 6.4);
      }
    }

    ctx.clearRect(0, 0, W, H);
    drawStars(time);

    ctx.globalCompositeOperation = "lighter";
    drawShooters(dt);
    drawParticles(dt);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ───────────── Pointer interaction ───────────── */

  function onPointerMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    targetX = e.clientX;
    targetY = e.clientY;
    if (document.body.classList.contains("is-locked")) return;
    if (glowEl) glowEl.style.opacity = "";
    document.body.classList.add("has-cursor");
    if (reduceMotion) return;
    if (!hasTrail || Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY) > 10) {
      hasTrail = true;
      lastTrailX = e.clientX;
      lastTrailY = e.clientY;
      spawnSparkle(e.clientX, e.clientY);
    }
  }

  function onPointerLeave() {
    document.body.classList.remove("has-cursor");
  }

  function onPointerDown(e) {
    if (document.body.classList.contains("is-locked")) return;
    if (e.button !== undefined && e.button !== 0) return;
    const target = e.target;
    if (target && target.closest && target.closest("button, a, .c-star, .intro, .sound-toggle")) return;
    spawnBurst(e.clientX, e.clientY, 12, 3.3, { gravity: 0.011 });
  }

  function handleResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 140);
  }

  function init() {
    resize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.requestAnimationFrame(frame);
  }

  init();

  return {
    spawnShootingStar: spawnShootingStar,
    spawnBurst: spawnBurst,
    spawnFirework: spawnFirework,
    fireworksShow: fireworksShow,
    spawnSparkle: spawnSparkle,
  };
})();
