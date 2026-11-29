(() => {
  const TRACK_FILES = [
    "yessir - toastyy (instrumental).mp3",
    "depleted - toastyy (instrumetal).mp3",
    "so fried - toastyy.mp3",
    "keoshi warrior - fettinyl x tez (p.toastyy).mp3",
    "wockyocky - fettinyl (p.toastyy).mp3",
    "chop - toastyy (instrumetnal).mp3",
    "extraterrestrial - toastyy (instrumetal).mp3",
    "keef 2016 - toastyy (instrumental).mp3",
    "make it work - toastyy x chronic b (instrumental).mp3",
    "save her - fettinyl (p. toastyy).mp3",
    "superman - toastyy.mp3",
    "my kitchen - fettinyl x toastyy.mp3",
    "highlight reel - toastyy x LC.mp3",
    "too lame - toastyy.mp3",
    "drugrich - otis (p. toastyy).mp3",
    "PHANTOM - TAGGR (instrumental).mp3",
    "space feds on me - toastyy (instrumental).mp3"
  ];
  const VOL_KEY = "toastyy_fish_deck_vol_v1";

  const audio = document.getElementById("toast-audio");
  if (!audio) return;

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pauseGameAmbientIfAny() {
    // Pause any non-deck <audio> elements (e.g., ambient pond audio in audio.js)
    document.querySelectorAll("audio").forEach((el) => {
      if (el !== audio && !el.paused) {
        try { el.pause(); } catch (_) {}
      }
    });
  }

  const meter = {
    actx: null,
    analyser: null,
    freqData: null,
    sourceNode: null,
    hpfNode: null,
    lpfNode: null,
    bassNode: null,
    dryGain: null,
    wetGain: null,
    convolverNode: null,
    fxParams: { hpf: 0, lpf: 1, reverb: 0, bass: 0 },

    createReverbBuffer(actx) {
      const sr = actx.sampleRate;
      const len = Math.floor(sr * 1.8);
      const buf = actx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const decay = Math.pow(1 - i / len, 2.1);
          data[i] = ((Math.random() * 2 - 1) * 0.7 + Math.sin(i * 0.03) * 0.15) * decay;
        }
      }
      return buf;
    },

    applyFxToNodes() {
      if (!this.actx || !this.hpfNode || !this.lpfNode || !this.bassNode || !this.dryGain || !this.wetGain) {
        return;
      }
      const now = this.actx.currentTime;
      const hpfFreq = 20 * Math.pow(2500 / 20, this.fxParams.hpf);
      const lpfFreq = 200 * Math.pow(20000 / 200, this.fxParams.lpf);
      const bassDb = this.fxParams.bass * 14;
      const revMix = this.fxParams.reverb * 0.75;

      this.hpfNode.frequency.setTargetAtTime(hpfFreq, now, 0.015);
      this.lpfNode.frequency.setTargetAtTime(lpfFreq, now, 0.015);
      this.bassNode.gain.setTargetAtTime(bassDb, now, 0.015);
      this.wetGain.gain.setTargetAtTime(revMix, now, 0.02);
      this.dryGain.gain.setTargetAtTime(1 - revMix * 0.15, now, 0.02);
    },

    setFxParam(key, normVal) {
      this.fxParams[key] = Math.max(0, Math.min(1, Number(normVal) || 0));
      this.ensureGraph();
      if (this.actx && this.actx.state === "suspended") {
        this.actx.resume().catch(() => {});
      }
      this.applyFxToNodes();
    },

    ensureGraph() {
      if (window.location.protocol === "file:") return false;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        if (!this.actx) this.actx = new AudioCtx();
        if (!this.sourceNode) {
          this.sourceNode = this.actx.createMediaElementSource(audio);
          this.hpfNode = this.actx.createBiquadFilter();
          this.hpfNode.type = "highpass";
          this.hpfNode.Q.value = 0.7;

          this.lpfNode = this.actx.createBiquadFilter();
          this.lpfNode.type = "lowpass";
          this.lpfNode.Q.value = 0.7;

          this.bassNode = this.actx.createBiquadFilter();
          this.bassNode.type = "lowshelf";
          this.bassNode.frequency.value = 115;

          this.dryGain = this.actx.createGain();
          this.wetGain = this.actx.createGain();
          this.convolverNode = this.actx.createConvolver();
          this.convolverNode.buffer = this.createReverbBuffer(this.actx);

          this.analyser = this.actx.createAnalyser();
          this.analyser.fftSize = 256;
          this.analyser.smoothingTimeConstant = 0.25;
          this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

          this.sourceNode.connect(this.hpfNode);
          this.hpfNode.connect(this.lpfNode);
          this.lpfNode.connect(this.bassNode);

          this.bassNode.connect(this.dryGain);
          this.dryGain.connect(this.analyser);

          this.bassNode.connect(this.convolverNode);
          this.convolverNode.connect(this.wetGain);
          this.wetGain.connect(this.analyser);

          this.analyser.connect(this.actx.destination);
          this.applyFxToNodes();
        }
        return true;
      } catch (_) {
        return false;
      }
    }
  };

  const playlist = shuffleArray(TRACK_FILES);
  const playBtn = document.getElementById("toast-play-toggle");
  const prevBtn = document.getElementById("toast-prev-btn");
  const nextBtn = document.getElementById("toast-next-btn");
  const xyBtn = document.getElementById("toast-xy-btn");
  const fxBtn = document.getElementById("toast-fx-btn");
  const listBtn = document.getElementById("toast-list-btn");
  const modeAmbientBtn = document.getElementById("mode-ambient-btn");
  const modeBeatsBtn = document.getElementById("mode-beats-btn");
  const xyDrawer = document.getElementById("toast-xy-drawer");
  const fxDrawer = document.getElementById("toast-fx-drawer");
  const listDrawer = document.getElementById("toast-music-drawer");
  const listEl = document.getElementById("toast-track-list");
  const nowPlayingBox = document.getElementById("toast-now-playing-box");
  const nowPlaying = document.getElementById("toast-now-playing");
  const timeReadout = document.getElementById("toast-time-readout");
  const seek = document.getElementById("toast-seek");
  const volSlider = document.getElementById("toast-volume");
  const eqCanvas = document.getElementById("toast-eq-canvas");

  let current = 0;
  let xyNormX = 0;
  let xyNormY = 0;
  let draggingXY = false;

  function setModeUi(mode) {
    if (modeAmbientBtn) modeAmbientBtn.classList.toggle("is-active", mode === "ambient");
    if (modeBeatsBtn) modeBeatsBtn.classList.toggle("is-active", mode === "beats");
  }

  if (modeAmbientBtn) {
    modeAmbientBtn.addEventListener("click", () => {
      audio.pause();
      if (playBtn) playBtn.textContent = "Play";
      setModeUi("ambient");
      const muteBtn = document.getElementById("btn-toggle-mute");
      if (muteBtn && muteBtn.textContent.includes("🔇")) {
        muteBtn.click();
      }
    });
  }

  if (modeBeatsBtn) {
    modeBeatsBtn.addEventListener("click", () => {
      setModeUi("beats");
      if (!audio.src) selectTrack(current, true);
      else if (audio.paused) playCurrent();
    });
  }

  // XY Pad
  const xyPad = document.getElementById("xy-pad");
  const xyPuck = document.getElementById("xy-puck");
  const xyResetBtn = document.getElementById("xy-reset-btn");
  const xySpeedReadout = document.getElementById("xy-speed-readout");
  const xyToneReadout = document.getElementById("xy-tone-readout");

  function applyXYPad(nx, ny) {
    xyNormX = Math.max(-1, Math.min(1, nx));
    xyNormY = Math.max(-1, Math.min(1, ny));
    if (xyPuck) {
      xyPuck.style.left = `${(xyNormX * 0.5 + 0.5) * 100}%`;
      xyPuck.style.top = `${(-xyNormY * 0.5 + 0.5) * 100}%`;
    }
    const rate = Number((1 + xyNormX * 0.35).toFixed(2));
    audio.playbackRate = rate;
    if ("preservesPitch" in audio) audio.preservesPitch = false;

    const tonePct = Math.round(xyNormY * 100);
    const lcdScreen = document.querySelector(".ipod-lcd-screen");
    if (lcdScreen) {
      lcdScreen.style.filter = `brightness(${(1 + xyNormY * 0.1).toFixed(2)}) contrast(${(1 + Math.abs(xyNormY) * 0.06).toFixed(2)})`;
    }
    if (xySpeedReadout) xySpeedReadout.textContent = `SPD ${rate.toFixed(2)}x`;
    if (xyToneReadout) xyToneReadout.textContent = `TONE ${tonePct >= 0 ? "+" : ""}${tonePct}%`;
  }

  function updateXYFromClient(clientX, clientY) {
    if (!xyPad) return;
    const rect = xyPad.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    applyXYPad(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2);
  }

  if (xyPad) {
    xyPad.addEventListener("pointerdown", (e) => {
      draggingXY = true;
      xyPad.setPointerCapture(e.pointerId);
      updateXYFromClient(e.clientX, e.clientY);
    });
    xyPad.addEventListener("pointermove", (e) => {
      if (draggingXY) updateXYFromClient(e.clientX, e.clientY);
    });
    xyPad.addEventListener("pointerup", () => { draggingXY = false; });
    xyPad.addEventListener("pointercancel", () => { draggingXY = false; });
    xyPad.addEventListener("dblclick", () => applyXYPad(0, 0));
  }
  if (xyResetBtn) xyResetBtn.addEventListener("click", () => applyXYPad(0, 0));
  applyXYPad(0, 0);

  // FX Knobs
  const knobState = { hpf: 0, lpf: 1, reverb: 0, bass: 0 };
  const knobConfigs = [
    {
      id: "hpf", el: document.getElementById("knob-hpf"), valEl: document.getElementById("val-hpf"),
      format: (v) => {
        const hz = Math.round(20 * Math.pow(2500 / 20, v));
        return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${hz}Hz`;
      }
    },
    {
      id: "lpf", el: document.getElementById("knob-lpf"), valEl: document.getElementById("val-lpf"),
      format: (v) => {
        const hz = Math.round(200 * Math.pow(20000 / 200, v));
        return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${hz}Hz`;
      }
    },
    {
      id: "reverb", el: document.getElementById("knob-reverb"), valEl: document.getElementById("val-reverb"),
      format: (v) => `${Math.round(v * 100)}%`
    },
    {
      id: "bass", el: document.getElementById("knob-bass"), valEl: document.getElementById("val-bass"),
      format: (v) => `+${(v * 14).toFixed(1)}dB`
    }
  ];

  function setKnobValue(cfg, norm) {
    const clamped = Math.max(0, Math.min(1, norm));
    knobState[cfg.id] = clamped;
    if (cfg.el) {
      cfg.el.style.setProperty("--angle", `${(-135 + clamped * 270).toFixed(1)}deg`);
      cfg.el.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
    }
    if (cfg.valEl) cfg.valEl.textContent = cfg.format(clamped);
    meter.setFxParam(cfg.id, clamped);
  }

  function resetAllKnobs() {
    setKnobValue(knobConfigs[0], 0);
    setKnobValue(knobConfigs[1], 1);
    setKnobValue(knobConfigs[2], 0);
    setKnobValue(knobConfigs[3], 0);
  }

  knobConfigs.forEach((cfg) => {
    if (!cfg.el) return;
    let startY = 0;
    let startVal = 0;
    cfg.el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      startY = e.clientY;
      startVal = knobState[cfg.id];
      cfg.el.classList.add("is-dragging");
      cfg.el.setPointerCapture(e.pointerId);
    });
    cfg.el.addEventListener("pointermove", (e) => {
      if (!cfg.el.classList.contains("is-dragging")) return;
      setKnobValue(cfg, startVal + (startY - e.clientY) / 85);
    });
    const endDrag = () => cfg.el.classList.remove("is-dragging");
    cfg.el.addEventListener("pointerup", endDrag);
    cfg.el.addEventListener("pointercancel", endDrag);
    cfg.el.addEventListener("dblclick", () => setKnobValue(cfg, cfg.id === "lpf" ? 1 : 0));
  });

  const fxResetBtn = document.getElementById("fx-reset-btn");
  if (fxResetBtn) fxResetBtn.addEventListener("click", resetAllKnobs);
  resetAllKnobs();

  function setDrawer(target) {
    const showXy = target === "xy" && xyDrawer && !xyDrawer.classList.contains("open");
    const showFx = target === "fx" && fxDrawer && !fxDrawer.classList.contains("open");
    const showList = target === "list" && listDrawer && !listDrawer.classList.contains("open");
    if (xyDrawer) xyDrawer.classList.toggle("open", showXy);
    if (fxDrawer) fxDrawer.classList.toggle("open", showFx);
    if (listDrawer) listDrawer.classList.toggle("open", showList);
    if (xyBtn) xyBtn.setAttribute("aria-expanded", String(showXy));
    if (fxBtn) fxBtn.setAttribute("aria-expanded", String(showFx));
    if (listBtn) listBtn.setAttribute("aria-expanded", String(showList));
    if (showList) renderList();
  }

  if (xyBtn) xyBtn.addEventListener("click", () => setDrawer("xy"));
  if (fxBtn) fxBtn.addEventListener("click", () => setDrawer("fx"));
  if (listBtn) listBtn.addEventListener("click", () => setDrawer("list"));

  // 8-FPS Marquee for overflowing track title
  let scrollOffset = 0;
  let pauseTicks = 8;
  let shouldScroll = false;

  function updateMarquee() {
    if (!nowPlaying || !nowPlayingBox) return;
    nowPlaying.style.transform = "translate3d(0px, 0, 0)";
    scrollOffset = 0;
    pauseTicks = 8;
    shouldScroll = nowPlaying.scrollWidth > nowPlayingBox.clientWidth + 1;
  }

  setInterval(() => {
    if (!shouldScroll || !nowPlaying || !nowPlayingBox) return;
    if (pauseTicks > 0) {
      pauseTicks--;
      return;
    }
    const maxTravel = nowPlaying.scrollWidth - nowPlayingBox.clientWidth;
    if (maxTravel <= 0) {
      shouldScroll = false;
      return;
    }
    scrollOffset += 4;
    if (scrollOffset >= maxTravel + 14) {
      scrollOffset = 0;
      pauseTicks = 10;
    }
    nowPlaying.style.transform = `translate3d(${-scrollOffset}px, 0, 0)`;
  }, 125);

  window.addEventListener("resize", updateMarquee);

  function setVolume(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    audio.volume = clamped / 100;
    audio.muted = false;
    if (volSlider) volSlider.value = String(clamped);
    try { localStorage.setItem(VOL_KEY, String(clamped)); } catch (_) {}
  }

  let savedVol = 75;
  try {
    const raw = localStorage.getItem(VOL_KEY);
    if (raw !== null && !Number.isNaN(Number(raw))) savedVol = Number(raw);
  } catch (_) {}
  setVolume(savedVol);
  if (volSlider) volSlider.addEventListener("input", (e) => setVolume(e.target.value));

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function renderList() {
    if (!listEl) return;
    const frag = document.createDocumentFragment();
    playlist.forEach((filename, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-track-item" + (i === current ? " active" : "");
      btn.textContent = `${i + 1}. ${filename}`;
      btn.title = filename;
      btn.addEventListener("click", () => selectTrack(i, true));
      frag.appendChild(btn);
    });
    listEl.replaceChildren(frag);
  }

  function playCurrent() {
    pauseGameAmbientIfAny();
    setModeUi("beats");
    meter.ensureGraph();
    if (meter.actx && meter.actx.state === "suspended") {
      meter.actx.resume().catch(() => {});
    }
    audio.playbackRate = Number((1 + xyNormX * 0.35).toFixed(2));
    if ("preservesPitch" in audio) audio.preservesPitch = false;
    audio.play().then(() => {
      if (playBtn) playBtn.textContent = "Pause";
    }).catch(() => {
      if (playBtn) playBtn.textContent = "Play";
    });
  }

  function selectTrack(index, autoplay) {
    current = ((index % playlist.length) + playlist.length) % playlist.length;
    const filename = playlist[current];
    audio.src = encodeURI(`music/${filename}`);
    if (nowPlaying) nowPlaying.textContent = filename;
    if (nowPlayingBox) nowPlayingBox.title = filename;
    requestAnimationFrame(updateMarquee);
    if (seek) seek.value = 0;
    if (timeReadout) timeReadout.textContent = "0:00 / 0:00";
    if (listDrawer && listDrawer.classList.contains("open")) renderList();
    if (autoplay) playCurrent();
  }

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      if (!audio.src) selectTrack(current, false);
      if (audio.paused) playCurrent();
      else {
        audio.pause();
        playBtn.textContent = "Play";
      }
    });
  }

  audio.addEventListener("play", () => {
    pauseGameAmbientIfAny();
    setModeUi("beats");
    if (playBtn) playBtn.textContent = "Pause";
  });

  audio.addEventListener("pause", () => {
    if (playBtn) playBtn.textContent = "Play";
  });

  if (prevBtn) prevBtn.addEventListener("click", () => selectTrack(current - 1, !audio.paused));
  if (nextBtn) nextBtn.addEventListener("click", () => selectTrack(current + 1, !audio.paused));

  audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    if (seek) seek.value = (audio.currentTime / audio.duration) * 100;
    if (timeReadout) timeReadout.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
  });

  if (seek) {
    seek.addEventListener("input", () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      audio.currentTime = (Number(seek.value) / 100) * audio.duration;
    });
  }

  audio.addEventListener("ended", () => selectTrack(current + 1, true));

  // 8-FPS EQ bar renderer (only animates while playing)
  if (eqCanvas) {
    const eqCtx = eqCanvas.getContext("2d");
    const barCount = 12;
    const heights = new Array(barCount).fill(0.12);
    let lastEq = 0;

    function renderEq(now) {
      requestAnimationFrame(renderEq);
      if (now - lastEq < 1000 / 8) return;
      lastEq = now;

      const playing = !audio.paused && audio.volume > 0.001 && !audio.muted;
      const w = eqCanvas.width;
      const h = eqCanvas.height;
      eqCtx.clearRect(0, 0, w, h);

      const hasFreq = playing && meter.analyser && meter.freqData &&
        meter.actx && meter.actx.state === "running";
      if (hasFreq) meter.analyser.getByteFrequencyData(meter.freqData);

      for (let i = 0; i < barCount; i++) {
        let target = 0.12;
        if (playing) {
          if (hasFreq) {
            const start = Math.floor((i / barCount) * meter.freqData.length * 0.65);
            const end = Math.max(start + 1, Math.floor(((i + 1) / barCount) * meter.freqData.length * 0.65));
            let sum = 0;
            for (let b = start; b < end; b++) sum += meter.freqData[b];
            target = Math.max(0.16, Math.min(1, (sum / (end - start) / 255) * 1.2));
          } else {
            target = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(now * 0.009 + i * 0.55));
          }
        }
        heights[i] = heights[i] * 0.35 + target * 0.65;
        const bh = Math.max(2, Math.round(heights[i] * (h - 3)));
        const barW = Math.max(2, (w - 2 * (barCount - 1)) / barCount);
        const x = Math.round(i * (barW + 2));
        eqCtx.fillStyle = heights[i] > 0.72 ? "#ffffff" : "#9be0ff";
        eqCtx.fillRect(x, h - bh - 1, Math.round(barW), bh);
      }
    }
    requestAnimationFrame(renderEq);
  }

  selectTrack(0, false);
})();