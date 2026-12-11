// نظام صوتي واقعي ومحلي بالكامل (خطوات متعددة الطبقات، أبواب، ساعة حائط، جهاز أغاني بمقاطع ثابتة + أغنية زلمة)

const CALM_TRACKS = [
  {
    nameAr: "١ — هدوء المساء",
    tempoMs: 560,
    notes: [261.63, 329.63, 392.0, 493.88, 220.0, 261.63, 329.63, 392.0, 174.61, 220.0, 261.63, 349.23, 196.0, 246.94, 293.66, 392.0],
  },
  {
    nameAr: "٢ — دفء البيت",
    tempoMs: 600,
    notes: [293.66, 369.99, 440.0, 523.25, 246.94, 293.66, 369.99, 440.0, 196.0, 246.94, 293.66, 369.99, 220.0, 277.18, 329.63, 440.0],
  },
  {
    nameAr: "٣ — نسيم الليل",
    tempoMs: 540,
    notes: [349.23, 440.0, 523.25, 440.0, 329.63, 392.0, 493.88, 392.0, 293.66, 349.23, 440.0, 349.23, 261.63, 329.63, 392.0, 523.25],
  },
];

class RealisticSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.stereoGain = null;
    this.noiseBuffer = null;

    this.volume = 0.85;
    this.muted = false;

    this.stereoPos = { x: -2.2, z: -2.1 };
    this.clockPos = { x: -1.47, z: 0.1 };

    this.stereoMode = "calm"; // "calm" | "zalama" | "off"
    this.trackIndex = 0;
    this.noteStep = 0;
    this.calmTimer = null;

    this.zalamaBuffer = null;
    this.zalamaSource = null;
    this.zalamaLoading = false;
    this.zalamaFallbackAudio = null;
    this.clockToggle = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.masterGain);

      this.stereoGain = this.ctx.createGain();
      this.stereoGain.gain.value = 0.45;
      this.stereoGain.connect(this.masterGain);

      this._createNoiseBuffer();
      this._preloadZalama();
    }

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.6);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  async _preloadZalama() {
    if (this.zalamaBuffer || this.zalamaLoading) return;
    this.zalamaLoading = true;
    try {
      const res = await fetch("audio/zalama.mp3");
      const arr = await res.arrayBuffer();
      if (this.ctx) {
        this.zalamaBuffer = await this.ctx.decodeAudioData(arr);
        if (this.stereoMode === "zalama") {
          this._startZalamaPlayback();
        }
      }
    } catch (_) {
      // بديل HTMLAudio إذا تعذر فك الترميز
      try {
        this.zalamaFallbackAudio = new Audio("audio/zalama.mp3");
        this.zalamaFallbackAudio.loop = true;
      } catch (_) {}
    } finally {
      this.zalamaLoading = false;
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    this._syncMasterGain();
  }

  setMuted(isMuted) {
    this.muted = Boolean(isMuted);
    this._syncMasterGain();
  }

  _syncMasterGain() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
    if (this.zalamaFallbackAudio) {
      this.zalamaFallbackAudio.volume = this.muted ? 0 : this.volume * 0.65;
    }
  }

  // تحديث مستوى صوت المسجل حسب مسافة اللاعب من جهاز الأغاني
  updateSpatialAudio(playerX, playerZ) {
    if (!this.stereoGain || !this.ctx) return;
    const d = Math.hypot(playerX - this.stereoPos.x, playerZ - this.stereoPos.z);
    const base = this.stereoMode === "zalama" ? 0.72 : 0.34;
    const atten = Math.max(0.16, 1.0 - d / 13.5);
    this.stereoGain.gain.setTargetAtTime(base * atten, this.ctx.currentTime, 0.08);
    if (this.zalamaFallbackAudio && this.stereoMode === "zalama") {
      this.zalamaFallbackAudio.volume = this.muted ? 0 : Math.min(1, this.volume * base * atten);
    }
  }

  setStereoMode(mode, dayNumber = 1) {
    if (this.stereoMode === mode && mode === "calm" && this.calmTimer) {
      // تبديل المقطع الثابت بترتيب الأيام
      this.trackIndex = (dayNumber - 1) % CALM_TRACKS.length;
      return;
    }
    this.stopStereo();
    this.stereoMode = mode;
    this.trackIndex = (dayNumber - 1) % CALM_TRACKS.length;
    this.noteStep = 0;

    if (mode === "calm") {
      this._startCalmMusic();
    } else if (mode === "zalama") {
      this._startZalamaPlayback();
    }
  }

  getCurrentTrackName() {
    if (this.stereoMode === "zalama") return "♪ زلمة — شريط غريب!";
    return CALM_TRACKS[this.trackIndex % CALM_TRACKS.length].nameAr;
  }

  _startCalmMusic() {
    if (this.calmTimer) clearInterval(this.calmTimer);
    const playStep = () => {
      if (!this.ctx || this.ctx.state !== "running" || this.stereoMode !== "calm") return;
      const track = CALM_TRACKS[this.trackIndex % CALM_TRACKS.length];
      const freq = track.notes[this.noteStep % track.notes.length];
      this.noteStep += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      sub.type = "sine";
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(this.stereoGain);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.55);
      sub.stop(now + 0.55);
    };
    const track = CALM_TRACKS[this.trackIndex % CALM_TRACKS.length];
    this.calmTimer = setInterval(playStep, track.tempoMs);
    playStep();
  }

  _startZalamaPlayback() {
    if (!this.ctx) return;
    if (this.zalamaBuffer) {
      try {
        if (this.zalamaSource) {
          this.zalamaSource.stop();
          this.zalamaSource.disconnect();
        }
      } catch (_) {}
      const src = this.ctx.createBufferSource();
      src.buffer = this.zalamaBuffer;
      src.loop = true;
      src.connect(this.stereoGain);
      src.start(0);
      this.zalamaSource = src;
    } else if (this.zalamaFallbackAudio) {
      this.zalamaFallbackAudio.currentTime = 0;
      this.zalamaFallbackAudio.play().catch(() => {});
    } else {
      this._preloadZalama();
    }
  }

  stopStereo() {
    if (this.calmTimer) {
      clearInterval(this.calmTimer);
      this.calmTimer = null;
    }
    if (this.zalamaSource) {
      try {
        this.zalamaSource.stop();
        this.zalamaSource.disconnect();
      } catch (_) {}
      this.zalamaSource = null;
    }
    if (this.zalamaFallbackAudio) {
      this.zalamaFallbackAudio.pause();
    }
  }

  // صوت خطوة واقعي (خشب / بلاط / سجادة)
  playFootstep(surface = "wood") {
    if (!this.ctx || this.ctx.state !== "running" || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // طبقة احتكاك الحذاء بالأرضية (ضوضاء مرشّحة)
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(
      surface === "tile" ? 1350 * jitter : surface === "rug" ? 420 * jitter : 760 * jitter,
      now
    );
    bp.Q.value = surface === "tile" ? 1.8 : 1.1;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(surface === "rug" ? 0.04 : 0.095, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.08);

    // طبقة الرنين المنخفض للأرضية
    const thud = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    thud.type = "sine";
    const fStart = surface === "tile" ? 165 * jitter : surface === "rug" ? 88 * jitter : 118 * jitter;
    thud.frequency.setValueAtTime(fStart, now);
    thud.frequency.exponentialRampToValueAtTime(36, now + 0.085);

    tGain.gain.setValueAtTime(surface === "rug" ? 0.07 : 0.13, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    thud.connect(tGain);
    tGain.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.1);
  }

  // دقة ساعة الحائط حسب القرب من الممر
  playClockTick(playerX, playerZ, heavy = false) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const d = Math.hypot(playerX - this.clockPos.x, playerZ - this.clockPos.z);
    if (d > 8.5 && !heavy) return;
    const vol = Math.max(0.01, (1 - d / 9.5) * (heavy ? 0.14 : 0.055));

    const now = this.ctx.currentTime;
    this.clockToggle = !this.clockToggle;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(this.clockToggle ? 1120 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playMenuClick() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // صوت فتح الباب الواقعي (مقبض معدني + صرير خشب + إغلاق)
  playDoorOpen() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    // 1. نقرة المقبض المعدني
    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = "square";
    latch.frequency.setValueAtTime(340, now);
    latch.frequency.exponentialRampToValueAtTime(110, now + 0.045);
    latchGain.gain.setValueAtTime(0.09, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    latch.connect(latchGain);
    latchGain.connect(this.sfxGain);
    latch.start(now);
    latch.stop(now + 0.06);

    // 2. صرير المفصلات الخشبية
    const creak = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const cGain = this.ctx.createGain();
    creak.type = "sawtooth";
    creak.frequency.setValueAtTime(140, now + 0.06);
    creak.frequency.linearRampToValueAtTime(215, now + 0.25);
    creak.frequency.linearRampToValueAtTime(165, now + 0.42);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(480, now + 0.06);
    filter.Q.value = 2.2;
    cGain.gain.setValueAtTime(0.001, now + 0.06);
    cGain.gain.linearRampToValueAtTime(0.08, now + 0.14);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    creak.connect(filter);
    filter.connect(cGain);
    cGain.connect(this.sfxGain);
    creak.start(now + 0.06);
    creak.stop(now + 0.46);

    // 3. احتكاك هواء الباب
    if (this.noiseBuffer) {
      const air = this.ctx.createBufferSource();
      air.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(320, now + 0.08);
      const aGain = this.ctx.createGain();
      aGain.gain.setValueAtTime(0.05, now + 0.08);
      aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      air.connect(lp);
      lp.connect(aGain);
      aGain.connect(this.sfxGain);
      air.start(now + 0.08);
      air.stop(now + 0.45);
    }
  }

  playSuccessChime() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [392.0, 493.88, 587.33].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.09, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  }

  playResetTone() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [220.0, 164.81, 130.81].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now + i * 0.12);
      gain.gain.setValueAtTime(0.09, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.32);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.34);
    });
  }

  playVictoryFanfare() {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0.1, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.56);
    });
  }
}

export const soundEngine = new RealisticSoundEngine();
