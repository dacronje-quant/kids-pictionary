(function () {
  const MUTE_KEY = 'doodle_party_muted_v1';

  class SoundFX {
    constructor() {
      this.ctx = null;
      try {
        this.muted = localStorage.getItem(MUTE_KEY) === '1';
      } catch (e) {
        this.muted = false;
      }
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = !!muted;
      try {
        localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      } catch (e) {}
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) this.pop();
      return this.muted;
    }

    tone(freq, startOffset, duration, type = 'sine', gainPeak = 0.14, freqEnd = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    pop() {
      this.tone(420, 0, 0.09, 'sine', 0.12, 680);
    }

    select() {
      this.tone(523.25, 0, 0.08, 'triangle', 0.12);
      this.tone(659.25, 0.06, 0.11, 'triangle', 0.11);
    }

    tick() {
      this.tone(600, 0, 0.05, 'sine', 0.07, 500);
    }

    urgentTick() {
      this.tone(880, 0, 0.07, 'triangle', 0.11, 740);
    }

    correct() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, i * 0.085, i === notes.length - 1 ? 0.36 : 0.16, 'triangle', 0.14);
      });
    }

    timeUp() {
      this.tone(440, 0, 0.18, 'triangle', 0.12, 392);
      this.tone(349.23, 0.2, 0.34, 'sine', 0.12, 293.66);
    }

    fanfare() {
      const seq = [
        [523.25, 0.00, 0.14],
        [659.25, 0.13, 0.14],
        [783.99, 0.26, 0.14],
        [1046.5, 0.40, 0.24],
        [783.99, 0.62, 0.12],
        [1046.5, 0.74, 0.55]
      ];
      seq.forEach(([f, t, d]) => {
        this.tone(f, t, d, 'triangle', 0.13);
        this.tone(f * 0.5, t, d, 'sine', 0.05);
      });
    }

    undo() {
      this.tone(460, 0, 0.09, 'sine', 0.10, 290);
    }

    clear() {
      this.tone(360, 0, 0.18, 'sine', 0.10, 150);
      this.tone(240, 0.06, 0.18, 'triangle', 0.06, 110);
    }
  }

  window.SoundFX = new SoundFX();
})();
