window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Audio = (() => {
  let audioCtx = null;
  let masterGain = null;

  function makeDistortionCurve(amount = 80) {
    const n = 44100;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  function init() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioCtx) {
      audioCtx = new AudioContext();
      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-8, audioCtx.currentTime);
      compressor.knee.setValueAtTime(10, audioCtx.currentTime);
      compressor.ratio.setValueAtTime(10, audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.001, audioCtx.currentTime);
      compressor.release.setValueAtTime(0.18, audioCtx.currentTime);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.95, audioCtx.currentTime);
      masterGain.connect(compressor);
      compressor.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") {
      return audioCtx.resume().then(() => audioCtx.state === "running").catch(() => false);
    }
    return Promise.resolve(audioCtx.state === "running");
  }

  function isRunning() {
    return !!audioCtx && audioCtx.state === "running";
  }

  // Unlock audio automatically on any user gesture if browser blocked autoplay
  ["pointerdown", "keydown", "touchstart"].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
      },
      { once: true, passive: true }
    );
  });

  function playMontageCutSFX(isBigDrop = false) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;

    // 1. Whoosh / Whip-pan noise sweep
    const dur = 0.24;
    const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + dur);
    bp.Q.setValueAtTime(1.8, now);

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(masterGain);
    noise.start(now);

    // 2. Punchy Bass Hit on edit cut
    const bass = audioCtx.createOscillator();
    const bGain = audioCtx.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(isBigDrop ? 130 : 95, now);
    bass.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    bGain.gain.setValueAtTime(isBigDrop ? 0.55 : 0.36, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    bass.connect(bGain);
    bGain.connect(masterGain);
    bass.start(now);
    bass.stop(now + 0.34);

    // 3. Crisp camera shutter click
    const click = audioCtx.createOscillator();
    const cGain = audioCtx.createGain();
    click.type = "triangle";
    click.frequency.setValueAtTime(1850, now);
    click.frequency.exponentialRampToValueAtTime(420, now + 0.035);
    cGain.gain.setValueAtTime(0.18, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    click.connect(cGain);
    cGain.connect(masterGain);
    click.start(now);
    click.stop(now + 0.045);
  }

  function playMorningBirdChirp() {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const base = 2400 + Math.random() * 1100;
    [0, 0.11].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + offset + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + offset + 0.09);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.055, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });
  }

  function playFootstep() {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const len = Math.floor(audioCtx.sampleRate * 0.1);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(280 + Math.random() * 90, now);
    filter.Q.setValueAtTime(1.3, now);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  function playExtremeJumpscare() {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const dur = 2.4;

    const shaper = audioCtx.createWaveShaper();
    shaper.curve = makeDistortionCurve(140);
    shaper.oversample = "2x";
    shaper.connect(masterGain);

    // 1. Sub-Bass Slam
    const boom = audioCtx.createOscillator();
    const bGain = audioCtx.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(140, now);
    boom.frequency.exponentialRampToValueAtTime(28, now + 0.75);
    bGain.gain.setValueAtTime(1.35, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    boom.connect(bGain);
    bGain.connect(masterGain);
    boom.start(now);
    boom.stop(now + 1.65);

    // 2. Guttural Distorted Monster Roar
    const roar = audioCtx.createOscillator();
    const roarLfo = audioCtx.createOscillator();
    const roarLfoGain = audioCtx.createGain();
    const roarGain = audioCtx.createGain();
    roar.type = "sawtooth";
    roar.frequency.setValueAtTime(118, now);
    roar.frequency.exponentialRampToValueAtTime(64, now + dur);
    roarLfo.frequency.setValueAtTime(42, now);
    roarLfoGain.gain.setValueAtTime(55, now);
    roarGain.gain.setValueAtTime(0.55, now);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    roarLfo.connect(roarLfoGain);
    roarLfoGain.connect(roar.frequency);
    roar.connect(roarGain);
    roarGain.connect(shaper);
    roar.start(now);
    roarLfo.start(now);
    roar.stop(now + dur + 0.05);
    roarLfo.stop(now + dur + 0.05);

    // 3. Piercing Dissonant Shriek Cluster
    [554, 784, 1108, 1568, 2217].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const lfo = audioCtx.createOscillator();
      const lfoG = audioCtx.createGain();
      const g = audioCtx.createGain();

      osc.type = idx % 2 === 0 ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(f * 1.18, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.68, now + dur);

      lfo.frequency.setValueAtTime(38 + idx * 14, now);
      lfoG.gain.setValueAtTime(120 + idx * 45, now);

      g.gain.setValueAtTime(0.36, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      osc.connect(g);
      g.connect(shaper);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.05);
      lfo.stop(now + dur + 0.05);
    });

    // 4. Harsh Screaming Static Burst
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(900, now + dur);
    bp.Q.setValueAtTime(0.9, now);

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.85, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(masterGain);
    noise.start(now);
  }

  return {
    init,
    isRunning,
    playMontageCutSFX,
    playMorningBirdChirp,
    playFootstep,
    playExtremeJumpscare
  };
})();
