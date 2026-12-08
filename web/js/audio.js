/* ==========================================================================
   Manager Soccer Cards — Web Audio API Retro Stadium Sound Engine
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'msc_audio_v1';

  const DEFAULT_SETTINGS = {
    master: 0.75,
    crowd: 0.6,
    sfx: 0.8,
    crowdEnabled: true,
    sfxEnabled: true,
    muted: false
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.crowdGain = null;
      this.crowdFilter = null;
      this.crowdSource = null;
      this.crowdPlaying = false;
      this.settings = this._loadSettings();
    }

    _loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
        }
      } catch (_) {
        // Ignore storage errors inside sandboxed iframes
      }
      return Object.assign({}, DEFAULT_SETTINGS);
    }

    _saveSettings() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      } catch (_) {
        // Ignore storage errors
      }
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this._applyGains();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _applyGains() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const masterVal = this.settings.muted ? 0 : this.settings.master;
      this.masterGain.gain.setTargetAtTime(masterVal, now, 0.04);

      if (this.crowdGain) {
        const crowdTarget = this.settings.crowdEnabled ? this.settings.crowd * 0.24 : 0;
        this.crowdGain.gain.setTargetAtTime(crowdTarget, now, 0.12);
      }
    }

    updateSettings(partial) {
      Object.assign(this.settings, partial);
      this._saveSettings();
      this._applyGains();
    }

    toggleMute() {
      this.settings.muted = !this.settings.muted;
      this._saveSettings();
      this._applyGains();
      return this.settings.muted;
    }

    _createPinkNoiseBuffer(seconds) {
      const ctx = this.ctx;
      const length = Math.floor(ctx.sampleRate * seconds);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
      return buffer;
    }

    startCrowd() {
      const ctx = this.ensureContext();
      if (!ctx || this.crowdPlaying) return;

      const buffer = this._createPinkNoiseBuffer(3.0);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 0.75;

      // Gentle crowd wave modulation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.25;
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const gain = ctx.createGain();
      gain.gain.value = 0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();

      this.crowdSource = src;
      this.crowdLfo = lfo;
      this.crowdFilter = filter;
      this.crowdGain = gain;
      this.crowdPlaying = true;
      this._applyGains();
    }

    stopCrowd() {
      if (!this.crowdPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.crowdGain) {
        this.crowdGain.gain.setTargetAtTime(0, now, 0.12);
      }
      const src = this.crowdSource;
      const lfo = this.crowdLfo;
      setTimeout(() => {
        try { if (src) src.stop(); } catch (_) {}
        try { if (lfo) lfo.stop(); } catch (_) {}
      }, 320);
      this.crowdSource = null;
      this.crowdLfo = null;
      this.crowdGain = null;
      this.crowdFilter = null;
      this.crowdPlaying = false;
    }

    pulseCrowd(intensity = 1) {
      if (!this.ctx || !this.crowdPlaying || !this.settings.crowdEnabled || this.settings.muted) return;
      const now = this.ctx.currentTime;
      const baseGain = this.settings.crowd * 0.24;
      const peakGain = Math.min(0.65, baseGain * (1.8 + intensity * 0.9));
      this.crowdGain.gain.cancelScheduledValues(now);
      this.crowdGain.gain.setValueAtTime(this.crowdGain.gain.value, now);
      this.crowdGain.gain.linearRampToValueAtTime(peakGain, now + 0.18);
      this.crowdGain.gain.exponentialRampToValueAtTime(Math.max(0.01, baseGain), now + 1.6);

      if (this.crowdFilter) {
        this.crowdFilter.frequency.setTargetAtTime(920, now, 0.12);
        this.crowdFilter.frequency.setTargetAtTime(460, now + 0.7, 0.45);
      }
    }

    _playWhistleBlast(startTime, duration) {
      const ctx = this.ctx;
      const vol = this.settings.sfx * 0.22;
      if (vol <= 0.001) return;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const peaLfo = ctx.createOscillator();
      const peaDepth = ctx.createGain();
      const env = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(2680, startTime);
      osc2.frequency.setValueAtTime(2840, startTime);

      // Classic pea-whistle flutter
      peaLfo.frequency.setValueAtTime(38, startTime);
      peaDepth.gain.setValueAtTime(115, startTime);
      peaLfo.connect(peaDepth);
      peaDepth.connect(osc1.frequency);
      peaDepth.connect(osc2.frequency);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(vol, startTime + 0.025);
      env.gain.setValueAtTime(vol * 0.9, startTime + Math.max(0.03, duration - 0.04));
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(env);
      osc2.connect(env);
      env.connect(this.masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      peaLfo.start(startTime);

      const stopAt = startTime + duration + 0.02;
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      peaLfo.stop(stopAt);
    }

    playWhistle(kind = 'kickoff') {
      if (!this.settings.sfxEnabled || this.settings.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime + 0.02;

      if (kind === 'kickoff') {
        this._playWhistleBlast(t, 0.42);
      } else if (kind === 'halftime') {
        this._playWhistleBlast(t, 0.16);
        this._playWhistleBlast(t + 0.24, 0.34);
      } else if (kind === 'fulltime') {
        this._playWhistleBlast(t, 0.22);
        this._playWhistleBlast(t + 0.30, 0.16);
        this._playWhistleBlast(t + 0.56, 0.56);
      }
    }

    playCardFlip() {
      if (!this.settings.sfxEnabled || this.settings.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const t = ctx.currentTime;
      const buffer = this._createPinkNoiseBuffer(0.12);
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1100;

      const gain = ctx.createGain();
      const vol = this.settings.sfx * 0.22;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t);
      src.stop(t + 0.12);
    }

    playStamp() {
      if (!this.settings.sfxEnabled || this.settings.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(170, t);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.09);

      gain.gain.setValueAtTime(this.settings.sfx * 0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.11);
    }

    playGoalChime(isPlayerGoal) {
      if (!this.settings.sfxEnabled || this.settings.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const t = ctx.currentTime;
      const notes = isPlayerGoal ? [523.25, 659.25, 783.99] : [349.23, 311.13];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + idx * 0.09);
        gain.gain.setValueAtTime(this.settings.sfx * 0.16, t + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t + idx * 0.09);
        osc.stop(t + idx * 0.09 + 0.3);
      });
    }
  }

  global.MSC_Audio = new SoundEngine();
})(window);

