window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Audio = (() => {
  const SONG_PATH = encodeURI(
    "assets/X-COOL! (Tiktok Vers Best Part!) - tienanh109, HDN & MC K3[Edit Audio].mp3"
  );

  let audioCtx = null;
  let masterGain = null;
  let songEl = null;
  let analyser = null;
  let freqData = null;
  let fadeRaf = null;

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
    if (AudioContext && !audioCtx) {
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

    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    if (!songEl) {
      songEl = new Audio(SONG_PATH);
      songEl.loop = true;
      songEl.volume = 1.0;

      // Attach live FFT analyser on http/https (avoid file:// CORS media element tainting)
      if (audioCtx && location.protocol !== "file:") {
        try {
          const src = audioCtx.createMediaElementSource(songEl);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          freqData = new Uint8Array(analyser.frequencyBinCount);
          src.connect(analyser);
          analyser.connect(audioCtx.destination);
        } catch (_) {
          analyser = null;
        }
      }
    }
  }

  const SONG_START_OFFSET = 47.8; // Start right at the violent heavy beat drop

  function startSong() {
    init();
    if (!songEl) return;
    songEl.currentTime = SONG_START_OFFSET;
    songEl.volume = 1.0;
    songEl.play().catch(() => {});
  }

  function getSongTime(fallbackElapsed) {
    if (songEl && !songEl.paused && songEl.currentTime >= SONG_START_OFFSET) {
      return songEl.currentTime - SONG_START_OFFSET;
    }
    return fallbackElapsed;
  }

  function fadeSongTo(targetVol, durationSec = 1.6) {
    if (!songEl) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const startVol = songEl.volume;
    const t0 = performance.now();
    const durMs = durationSec * 1000;

    function step(now) {
      const p = Math.min(1, (now - t0) / durMs);
      songEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * p));
      if (p < 1) {
        fadeRaf = requestAnimationFrame(step);
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function stopSong() {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    if (songEl) {
      songEl.pause();
    }
  }

  /**
   * Returns 0..1 bass/beat energy for live FOV zoom pumps & visual punch.
   */
  function getBeatEnergy(t) {
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      // Average sub-bass & kick bins (0..8)
      let sum = 0;
      for (let i = 0; i < 9; i++) sum += freqData[i];
      const norm = sum / (9 * 255);
      return Math.pow(Math.max(0, (norm - 0.35) / 0.65), 1.6);
    }

    // Precision beat-grid fallback for file:// playback (~128 BPM violent drop = 0.468s/beat)
    const beatLen = 0.468;
    const phase = (t % beatLen) / beatLen;
    return Math.exp(-phase * 5.2);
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
    g.gain.setValueAtTime(0.3, now);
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
    startSong,
    getSongTime,
    fadeSongTo,
    stopSong,
    getBeatEnergy,
    playFootstep,
    playExtremeJumpscare
  };
})();
