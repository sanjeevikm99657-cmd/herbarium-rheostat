(function () {
  "use strict";

  const Herbarium = (window.Herbarium = window.Herbarium || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastDialTick = 0;
      this.lastSporeTick = 0;
      this.lastWarnTick = 0;
    }

    unlock() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      } catch (_err) {
        // Ignore browser audio restrictions gracefully.
      }
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
    }

    toggleMute() {
      this.muted = !this.muted;
      if (!this.muted) this.unlock();
      return this.muted;
    }

    _tone(freq, endFreq, duration, type, volume) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null && endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playDialTurn(speedRatio, isSporeCoated) {
      const now = performance.now();
      if (now - this.lastDialTick < 70) return;
      this.lastDialTick = now;

      if (isSporeCoated) {
        if (now - this.lastSporeTick > 140) {
          this.lastSporeTick = now;
          this._tone(310, 175, 0.09, "sawtooth", 0.045);
        }
        return;
      }

      const pitch = 210 + speedRatio * 140;
      this._tone(pitch, pitch * 1.04, 0.045, "triangle", 0.032);
    }

    playDelivered() {
      this._tone(523.25, 659.25, 0.14, "sine", 0.06);
      setTimeout(() => this._tone(783.99, 783.99, 0.18, "sine", 0.045), 65);
    }

    playSentryStir() {
      const now = performance.now();
      if (now - this.lastWarnTick < 420) return;
      this.lastWarnTick = now;
      this._tone(280, 390, 0.14, "triangle", 0.05);
    }

    playSentryScan() {
      this._tone(440, 620, 0.22, "sine", 0.035);
    }

    playCrash() {
      this._tone(210, 58, 0.35, "sawtooth", 0.11);
      setTimeout(() => this._tone(140, 42, 0.28, "square", 0.07), 50);
    }

    playFailAlarm() {
      this._tone(360, 220, 0.25, "sawtooth", 0.09);
      setTimeout(() => this._tone(310, 165, 0.32, "sawtooth", 0.09), 150);
    }

    playLevelWin() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        setTimeout(() => this._tone(n, n * 1.01, 0.24, "sine", 0.065), idx * 95);
      });
    }
  }

  Herbarium.audio = new SoundEngine();
})();
