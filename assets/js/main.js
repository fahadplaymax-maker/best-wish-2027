/* ══════════════════════════════════════════════════════════════
   Main — names, intro, reveal, constellation, answers, sound UI
   ══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const doc = document;
  const body = doc.body;
  const root = doc.documentElement;
  const $ = (sel, ctx) => (ctx || doc).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ───────────── Optional names via ?to=Name&from=YourName ───────────── */

  const params = new URLSearchParams(window.location.search);
  const cleanName = (value) => (value || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  const herName = cleanName(params.get("to"));
  const yourName = cleanName(params.get("from"));

  if (herName) {
    doc.title = "Happy New Year 2027 ✦ " + herName;
    const kicker = $("[data-intro-kicker]");
    if (kicker) kicker.textContent = herName + ", tumhare liye ek chhota sa tohfa";
    const nameEl = $("[data-her-name]");
    if (nameEl) {
      nameEl.textContent = herName + ",";
      nameEl.hidden = false;
    }
    $$("[data-to-tag]").forEach(function (el) {
      el.textContent = herName;
    });
    $$("[data-hero-for]").forEach(function (el) {
      el.textContent = herName + " ke liye, dil se";
    });
  }
  if (yourName) {
    $$("[data-from-name]").forEach(function (el) {
      el.textContent = "— " + yourName;
    });
    $$("[data-from-tag]").forEach(function (el) {
      el.textContent = yourName;
    });
  }

  /* ───────────── Intro: confetti, bokeh & live countdown ───────────── */

  (function buildIntroDecor() {
    const confettiWrap = $("#introConfetti");
    if (confettiWrap) {
      const colors = ["#ffe3ae", "#ff9ec4", "#c3adff", "#ffd08c", "#fff6ea", "#ffb3d1"];
      const frag = doc.createDocumentFragment();
      for (let i = 0; i < 20; i++) {
        const c = doc.createElement("i");
        c.style.setProperty("--l", (3 + Math.random() * 94).toFixed(1) + "%");
        c.style.setProperty("--size", (5 + Math.random() * 6).toFixed(1) + "px");
        c.style.setProperty("--c", colors[i % colors.length]);
        c.style.setProperty("--dur", (8 + Math.random() * 8).toFixed(1) + "s");
        c.style.setProperty("--delay", (-Math.random() * 14).toFixed(1) + "s");
        c.style.setProperty("--drift", (Math.random() * 90 - 45).toFixed(0) + "px");
        c.style.setProperty("--rot", (Math.random() * 520 + 180).toFixed(0) + "deg");
        if (i % 3 === 0) c.classList.add("is-round");
        frag.appendChild(c);
      }
      confettiWrap.appendChild(frag);
    }

    const bokehWrap = $("#introBokeh");
    if (bokehWrap) {
      const colors = ["#ffe3ae", "#ff9ec4", "#c3adff", "#ffd08c"];
      const frag = doc.createDocumentFragment();
      for (let i = 0; i < 12; i++) {
        const b = doc.createElement("i");
        b.style.setProperty("--l", (4 + Math.random() * 90).toFixed(1) + "%");
        b.style.setProperty("--t", (6 + Math.random() * 86).toFixed(1) + "%");
        b.style.setProperty("--size", (5 + Math.random() * 12).toFixed(1) + "px");
        b.style.setProperty("--c", colors[i % colors.length]);
        b.style.setProperty("--dur", (5 + Math.random() * 6).toFixed(1) + "s");
        b.style.setProperty("--delay", (-Math.random() * 8).toFixed(1) + "s");
        frag.appendChild(b);
      }
      bokehWrap.appendChild(frag);
    }
  })();

  (function startCountdown() {
    const box = $("#countdown");
    const label = $("#countdownLabel");
    const timer = $("#countdownTimer");
    if (!box || !timer) return;
    const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
    const pad = function (n) { return String(n).padStart(2, "0"); };
    let interval = null;

    function render() {
      const diff = target - Date.now();
      if (diff <= 0) {
        box.classList.add("is-done");
        if (label) label.textContent = "Naya saal 2027 aa gaya";
        timer.innerHTML = "<span>Mubarak ho ✨</span>";
        if (interval) {
          window.clearInterval(interval);
          interval = null;
        }
        return;
      }
      const total = Math.floor(diff / 1000);
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      timer.innerHTML =
        (days > 0 ? "<em>" + days + " din</em>" : "") +
        "<b>" + pad(hours) + "</b><i>:</i><b>" + pad(minutes) + "</b><i>:</i><b>" + pad(seconds) + "</b>";
    }

    render();
    if (target - Date.now() > 0) interval = window.setInterval(render, 1000);
  })();

  /* ───────────── Gentle pointer parallax (fine pointers only) ───────────── */

  (function pointerParallax() {
    if (reduceMotion) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    let raf = 0;
    let nextX = 0;
    let nextY = 0;
    window.addEventListener(
      "pointermove",
      function (e) {
        nextX = ((e.clientX / window.innerWidth) * 2 - 1);
        nextY = ((e.clientY / window.innerHeight) * 2 - 1);
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = 0;
          root.style.setProperty("--px", nextX.toFixed(3));
          root.style.setProperty("--py", nextY.toFixed(3));
        });
      },
      { passive: true }
    );
  })();

  /* ───────────── Keep the page starting from the top ───────────── */

  function jumpTop() {
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }
  if ("scrollRestoration" in window.history) {
    try { window.history.scrollRestoration = "manual"; } catch (err) { /* ignore */ }
  }
  jumpTop();
  window.addEventListener("load", jumpTop, { once: true });

  /* ───────────── Ride card: little stars ───────────── */

  (function buildRideStars() {
    const wrap = $("#rideStars");
    if (!wrap) return;
    const frag = doc.createDocumentFragment();
    for (let i = 0; i < 48; i++) {
      const s = doc.createElement("span");
      s.className = "ride-star";
      const size = (1 + Math.random() * 1.7).toFixed(2);
      s.style.left = (2 + Math.random() * 96).toFixed(2) + "%";
      s.style.top = (3 + Math.random() * 51).toFixed(2) + "%";
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.setProperty("--dur", (2.2 + Math.random() * 3.2).toFixed(2) + "s");
      s.style.setProperty("--delay", (-Math.random() * 5).toFixed(2) + "s");
      s.style.setProperty("--o", (0.45 + Math.random() * 0.5).toFixed(2));
      frag.appendChild(s);
    }
    wrap.appendChild(frag);
  })();

  /* ───────────── Heart constellation ───────────── */

  const heartHints = [
    "Ek aur khayal...",
    "Bas tumhara naam...",
    "Thori si bechaini...",
    "Aur yeh dil...",
    "Sitaron se bhi zyada...",
    "Kuch nahi, bas tum...",
  ];
  let hintStep = 0;

  (function buildHeart() {
    const svg = $("#heartSvg");
    if (!svg) return;
    const linesGroup = $(".constellation__lines", svg);
    const starsGroup = $(".constellation__stars", svg);
    const hint = $("#heartHint");
    const total = 24;
    const scale = 11.5;
    const cx = 280;
    const cy = 240;
    const points = [];

    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      points.push({
        x: cx + hx * scale + Math.sin(i * 2.1) * 2.4,
        y: cy - hy * scale + Math.cos(i * 1.7) * 2.4,
      });
    }

    let d = "M " + points[0].x.toFixed(1) + " " + points[0].y.toFixed(1);
    for (let i = 1; i < points.length; i++) {
      d += " L " + points[i].x.toFixed(1) + " " + points[i].y.toFixed(1);
    }
    d += " Z";

    function makePath(extraClass) {
      const p = doc.createElementNS(SVG_NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("class", "constellation__line" + (extraClass ? " " + extraClass : ""));
      return p;
    }

    const glowPath = makePath("constellation__line--glow");
    const linePath = makePath("");
    linesGroup.appendChild(glowPath);
    linesGroup.appendChild(linePath);

    let len = 1500;
    try { len = linePath.getTotalLength(); } catch (err) { /* keep fallback */ }
    glowPath.style.setProperty("--len", len.toFixed(1));
    linePath.style.setProperty("--len", len.toFixed(1));

    const starFrag = doc.createDocumentFragment();
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const r = i % 6 === 0 ? 4.3 : 2.8 + ((i * 5) % 4) * 0.22;
      const g = doc.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "c-star");
      g.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
      g.setAttribute("data-index", String(i));
      g.setAttribute("aria-hidden", "true");
      g.style.setProperty("--i", String(i));

      const halo = doc.createElementNS(SVG_NS, "circle");
      halo.setAttribute("class", "c-star__halo");
      halo.setAttribute("r", (r * 2.6).toFixed(1));
      g.appendChild(halo);

      if (i % 2 === 0) {
        const arm = r * 2.15 + 1.4;
        const cross = doc.createElementNS(SVG_NS, "path");
        cross.setAttribute("class", "c-star__cross");
        cross.setAttribute("d", "M " + (-arm).toFixed(1) + " 0 H " + arm.toFixed(1) + " M 0 " + (-arm).toFixed(1) + " V " + arm.toFixed(1));
        g.appendChild(cross);
      }

      const core = doc.createElementNS(SVG_NS, "circle");
      core.setAttribute("class", "c-star__core");
      core.setAttribute("r", r.toFixed(1));
      g.appendChild(core);

      const hit = doc.createElementNS(SVG_NS, "circle");
      hit.setAttribute("r", "24");
      hit.setAttribute("fill", "transparent");
      hit.setAttribute("pointer-events", "all");
      g.appendChild(hit);

      g.addEventListener("click", function (e) {
        e.stopPropagation();
        activateStar(i);
      });

      starFrag.appendChild(g);
    }
    starsGroup.appendChild(starFrag);

    function activateStar(index) {
      const star = starsGroup.querySelector('[data-index="' + index + '"]');
      if (hint) {
        hint.textContent = heartHints[hintStep % heartHints.length];
        hintStep++;
        if (hint.animate) {
          hint.animate(
            [{ opacity: 0.15, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }],
            { duration: 480, easing: "ease-out" }
          );
        }
      }
      if (star && window.NYSky) {
        const rect = star.getBoundingClientRect();
        window.NYSky.spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16, 3.4, {
          gravity: 0.003,
          colors: ["#ffe3ae", "#ff9ec4", "#fff6ea", "#c3adff"],
        });
      }
    }

    svg.setAttribute("role", "button");
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("aria-label", "Sitaron ko chhuo — dil ka constellation");
    svg.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateStar((hintStep * 5 + 3) % total);
      }
    });
  })();

  /* ───────────── Reveal on scroll ───────────── */

  const revealEls = $$(".reveal");
  revealEls.forEach(function (el) {
    if (el.dataset.delay) el.style.setProperty("--d", el.dataset.delay);
  });
  const heroReveals = revealEls.filter(function (el) { return !!el.closest(".hero"); });
  const belowReveals = revealEls.filter(function (el) { return !el.closest(".hero"); });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    belowReveals.forEach(function (el) { io.observe(el); });
  } else {
    belowReveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ───────────── Intro → experience ───────────── */

  const intro = $("#intro");
  const openBtn = $("#openBtn");
  const openBtn2 = $("#openBtn2");
  const experience = $("#experience");
  const soundToggle = $("#soundToggle");
  const soundLabel = $("#soundLabel");
  let opened = false;

  function updateSoundUI(isOn) {
    if (!soundToggle || !soundLabel) return;
    const on = typeof isOn === "boolean" ? isOn : window.NYSound && window.NYSound.isPlaying();
    body.classList.toggle("sound-off", !on);
    soundToggle.setAttribute("aria-pressed", on ? "true" : "false");
    soundToggle.setAttribute("aria-label", on ? "Music band karein" : "Music chalu karein");
    soundLabel.textContent = on ? "Sound On" : "Sound Off";
  }

  function openExperience() {
    if (opened) return;
    opened = true;

    let audioOk = false;
    if (window.NYSound) {
      audioOk = window.NYSound.start();
    }
    if (!audioOk && soundToggle) {
      soundToggle.hidden = true;
    } else {
      updateSoundUI(true);
    }

    jumpTop();
    experience.inert = false;
    experience.removeAttribute("inert");
    experience.setAttribute("aria-hidden", "false");

    heroReveals.forEach(function (el) { el.classList.add("is-visible"); });
    body.classList.remove("is-locked");
    body.classList.add("is-open");

    if (openBtn) openBtn.disabled = true;
    if (openBtn2) openBtn2.disabled = true;

    const rect = openBtn
      ? openBtn.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    intro.classList.add("is-leaving");
    intro.setAttribute("aria-hidden", "true");
    experience.focus({ preventScroll: true });

    window.setTimeout(function () {
      if (!window.NYSky) return;
      window.NYSky.spawnBurst(cx, cy, 38, 5.6, {
        gravity: 0.012,
        colors: ["#ffe3ae", "#ff9ec4", "#fff6ea", "#c3adff"],
      });
      window.NYSky.spawnFirework(cx, cy, "heart");
    }, 300);

    window.setTimeout(function () {
      if (window.NYSky) {
        window.NYSky.spawnShootingStar({
          x: window.innerWidth * 0.05,
          y: window.innerHeight * 0.13,
          angle: 0.48,
          speed: 880,
          life: 1.5,
          width: 2.2,
        });
      }
    }, 1250);

    window.setTimeout(function () {
      intro.hidden = true;
      intro.style.display = "none";
    }, 1200);
  }

  if (openBtn) openBtn.addEventListener("click", openExperience);
  if (openBtn2) openBtn2.addEventListener("click", openExperience);

  /* ───────────── Sound toggle ───────────── */

  if (soundToggle) {
    soundToggle.addEventListener("click", function () {
      if (!window.NYSound) return;
      const on = window.NYSound.toggle();
      updateSoundUI(on);
    });
  }

  /* ───────────── The question ───────────── */

  const yesBtn = $("#yesBtn");
  const laterBtn = $("#laterBtn");
  const answer = $("#answer");
  const ANSWERS = {
    yes:
      "<strong>Dil khush ho gaya! ✨</strong>" +
      "Naya saal sach mein khoobsurat ho gaya. Nayi shuruaat pakki — aur dil khushiyon se bhar gaya hai! 🎉" +
      "<small>Bas itni si baat, aur mera naya saal ban gaya. ✨</small>",
    later:
      "<strong>Koi baat nahi. 🌙</strong>" +
      "Main samajhta hoon. Naya saal tumhare liye khushiyon wala ho, aur jab dil kare... baat kar lena." +
      "<small>Tumhari “na” bhi meri izzat hai. ✨</small>",
  };
  let lastCelebration = 0;

  function chooseAnswer(kind) {
    if (!answer) return;
    const isYes = kind === "yes";

    answer.classList.remove("is-visible");
    answer.innerHTML = isYes ? ANSWERS.yes : ANSWERS.later;
    answer.classList.toggle("answer--yes", isYes);
    if (yesBtn) {
      yesBtn.classList.toggle("is-picked", isYes);
      yesBtn.setAttribute("aria-pressed", String(isYes));
    }
    if (laterBtn) {
      laterBtn.classList.toggle("is-picked", !isYes);
      laterBtn.setAttribute("aria-pressed", String(!isYes));
    }
    void answer.offsetWidth;
    answer.classList.add("is-visible");

    if (isYes) {
      const now = Date.now();
      if (now - lastCelebration > 3500) {
        lastCelebration = now;
        window.setTimeout(function () {
          if (window.NYSky) window.NYSky.fireworksShow();
        }, 220);
      }
    } else if (window.NYSky && laterBtn) {
      window.setTimeout(function () {
        const r = laterBtn.getBoundingClientRect();
        window.NYSky.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, 2.8, {
          gravity: 0.002,
          colors: ["#c3adff", "#ffe3ae", "#fff6ea"],
        });
      }, 120);
    }

    window.setTimeout(function () {
      if (answer.scrollIntoView) {
        answer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    }, 480);
  }

  if (yesBtn) {
    yesBtn.setAttribute("aria-pressed", "false");
    yesBtn.addEventListener("click", function () { chooseAnswer("yes"); });
  }
  if (laterBtn) {
    laterBtn.setAttribute("aria-pressed", "false");
    laterBtn.addEventListener("click", function () { chooseAnswer("later"); });
  }
})();
