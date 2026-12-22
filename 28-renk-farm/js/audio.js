window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Audio = (() => {
  const SONG_PATH = encodeURI(
    "assets/X-COOL! (Tiktok Vers Best Part!) - tienanh109, HDN & MC K3[Edit Audio].mp3"
  );
  const HO_PATH = encodeURI(
    "assets/Santa Claus Ho Ho Ho Sound Effect (free download).mp3"
  );
  const SONG_START_OFFSET = 47.8; // Start right at the violent heavy beat drop
  const HO_START_OFFSET = 5.1;    // "Ho ho ho! Merry Christmas!"

  let audioCtx = null;
  let masterGain = null;
  let songEl = null;
  let hoPreload = null;
  let analyser = null;
  let freqData = null;
  let fadeRaf = null;
  let hoTimers = [];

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

    if (!hoPreload) {
      hoPreload = new Audio(HO_PATH);
      hoPreload.preload = "auto";
      hoPreload.load();
    }
  }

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

  function spawnHoInstance(offsetSec = HO_START_OFFSET, vol = 1.0) {
    const a = new Audio(HO_PATH);
    a.volume = vol;
    a.currentTime = offsetSec;
    a.play().catch(() => {});
  }

  function playHoHoHoChristmas() {
    hoTimers.forEach((id) => clearTimeout(id));
    hoTimers = [];

    // 1. Massive Sub-Bass Slam for instant impact
    if (audioCtx && audioCtx.state === "running") {
      const now = audioCtx.currentTime;
      const boom = audioCtx.createOscillator();
      const bGain = audioCtx.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(140, now);
      boom.frequency.exponentialRampToValueAtTime(32, now + 0.75);
      bGain.gain.setValueAtTime(1.4, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      boom.connect(bGain);
      bGain.connect(masterGain);
      boom.start(now);
      boom.stop(now + 1.55);
    }

    // 2. Triple-layered "HO HO HO! MERRY CHRISTMAS!" right at 5.1s for maximum loudness
    spawnHoInstance(HO_START_OFFSET, 1.0);
    hoTimers.push(setTimeout(() => spawnHoInstance(HO_START_OFFSET, 1.0), 35));
    hoTimers.push(setTimeout(() => spawnHoInstance(HO_START_OFFSET, 1.0), 75));

    // 3. Near the end (1.1s -> 2.3s), overlay it over itself a ton of times!
    const chaosDelays = [1100, 1260, 1400, 1520, 1630, 1730, 1820, 1910, 1990, 2070, 2150, 2230];
    chaosDelays.forEach((ms) => {
      hoTimers.push(setTimeout(() => spawnHoInstance(HO_START_OFFSET, 1.0), ms));
    });
  }

  return {
    init,
    startSong,
    getSongTime,
    fadeSongTo,
    stopSong,
    getBeatEnergy,
    playFootstep,
    playHoHoHoChristmas
  };
})();
