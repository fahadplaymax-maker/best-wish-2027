/* ══════════════════════════════════════════════════════════════
   NYSound — a soft, generative music-box ambience (Web Audio).
   No audio files needed. Starts only after a user gesture.
   ══════════════════════════════════════════════════════════════ */
window.NYSound = (function () {
  "use strict";

  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  const NOTES = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51];
  const LOW_NOTES = [293.66, 369.99, 440.0];

  let ctx = null;
  let master = null;
  let dry = null;
  let reverb = null;
  let wet = null;
  let started = false;
  let playing = false;
  let loopTimer = null;
  let lastNote = -1;
  let noteCount = 0;

  function makeImpulse(seconds, decay) {
    const rate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * seconds));
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  function setup() {
    if (!AudioCtor) return false;
    try {
      ctx = new AudioCtor();
    } catch (err) {
      return false;
    }

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    dry = ctx.createGain();
    dry.gain.value = 0.72;
    dry.connect(master);

    reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(3.4, 2.8);
    wet = ctx.createGain();
    wet.gain.value = 0.42;
    reverb.connect(wet);
    wet.connect(master);

    /* Warm pad underneath */
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 520;
    padFilter.Q.value = 0.4;
    padFilter.connect(dry);
    padFilter.connect(reverb);

    const padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(padFilter);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.055;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.016;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();

    const padVoices = [
      { f: 73.42, type: "sine", gain: 0.58, detune: -3 },
      { f: 110.0, type: "sine", gain: 0.4, detune: 3 },
      { f: 146.83, type: "triangle", gain: 0.18, detune: -4 },
      { f: 220.0, type: "triangle", gain: 0.09, detune: 4 },
    ];
    padVoices.forEach(function (v) {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.value = v.f;
      osc.detune.value = v.detune;
      const g = ctx.createGain();
      g.gain.value = v.gain;
      osc.connect(g);
      g.connect(padGain);
      osc.start();
    });

    return true;
  }

  /* One soft music-box note: sine fundamental + quiet upper partials */
  function playBell(freq, gain, when) {
    if (!ctx) return;
    const t = ctx.currentTime + (when || 0);
    const dur = 3.8;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    env.connect(dry);
    env.connect(reverb);

    const partials = [
      [1, 1],
      [2.0, 0.24],
      [3.01, 0.07],
    ];
    partials.forEach(function (part) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq * part[0];
      const g = ctx.createGain();
      g.gain.value = part[1];
      osc.connect(g);
      g.connect(env);
      osc.start(t);
      osc.stop(t + dur + 0.1);
    });
  }

  function playPhrase() {
    if (!ctx || !playing || document.hidden || ctx.state !== "running") return;

    let idx = Math.floor(Math.random() * NOTES.length);
    if (idx === lastNote) idx = (idx + 2 + Math.floor(Math.random() * 3)) % NOTES.length;
    lastNote = idx;

    const roll = Math.random();
    if (roll < 0.26) {
      // a gentle two-note sparkle
      playBell(NOTES[idx], 0.07, 0);
      playBell(NOTES[(idx + 2) % NOTES.length], 0.055, 0.28);
    } else if (roll < 0.42) {
      // low warm echo
      playBell(LOW_NOTES[(Math.random() * LOW_NOTES.length) | 0], 0.05, 0);
      playBell(NOTES[idx], 0.062, 0.22);
    } else {
      playBell(NOTES[idx], 0.075 + Math.random() * 0.02, 0);
    }

    noteCount++;
    if (noteCount % 5 === 0) {
      playBell(LOW_NOTES[(Math.random() * LOW_NOTES.length) | 0], 0.042, 0.65);
    }
  }

  function loop() {
    playPhrase();
    loopTimer = window.setTimeout(loop, 2100 + Math.random() * 2400);
  }

  function start() {
    if (started) {
      playing = true;
      if (ctx && ctx.state === "suspended") ctx.resume();
      return true;
    }
    if (!setup()) return false;

    started = true;
    playing = true;
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.85, now + 3.4);

    // Opening notes
    playBell(NOTES[2], 0.085, 0.45);
    playBell(NOTES[4], 0.07, 0.95);
    playBell(NOTES[0], 0.065, 1.5);

    window.clearTimeout(loopTimer);
    loopTimer = window.setTimeout(loop, 2700);
    return true;
  }

  function setPlaying(value) {
    if (!started) {
      if (value) return start();
      return false;
    }
    playing = !!value;
    if (!ctx) return playing;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(playing ? 0.85 : 0.0001, now, 0.28);
    if (playing && ctx.state === "suspended") ctx.resume();
    return playing;
  }

  function toggle() {
    return setPlaying(!playing);
  }

  document.addEventListener("visibilitychange", function () {
    if (!ctx || !started) return;
    if (document.hidden) {
      ctx.suspend();
    } else if (playing) {
      ctx.resume();
    }
  });

  return {
    start: start,
    toggle: toggle,
    setPlaying: setPlaying,
    isPlaying: function () { return playing; },
    isStarted: function () { return started; },
    isSupported: function () { return !!AudioCtor; },
  };
})();
