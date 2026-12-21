/* Sounds are made on the device, like a little toy xylophone. Spoken instructions
   use the tablet's own offline voice through the Android app (window.DoodleVoice). */
(function () {
  const MUTE_KEY = 'doodle_party_muted_v1';
  const VOICE_KEY = 'doodle_party_voice_v1';
  const read = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };

  // Note names keep the little tunes readable.
  const NOTE = { G3: 196, C4: 261.63, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 };

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = read(MUTE_KEY) === '1';
    }

    ready() {
      if (this.muted) return null;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!this.ctx) {
        try {
          this.ctx = new Ctx();
          this.out = this.ctx.createDynamicsCompressor();
          const volume = this.ctx.createGain();
          volume.gain.value = 0.8;
          this.out.connect(volume).connect(this.ctx.destination);
        } catch (e) {
          this.ctx = null;
          return null;
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = !!muted;
      write(MUTE_KEY, this.muted ? '1' : '0');
      if (this.muted) window.Voice.stop();
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) this.select();
      return this.muted;
    }

    tone(freq, at, length, type, level, slideTo = null) {
      const ctx = this.ready();
      if (!ctx) return;
      const t = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(this.out);
      osc.start(t);
      osc.stop(t + length + 0.03);
    }

    // A soft mallet: a warm base note and a bright ping that fades sooner.
    bell(note, at = 0, length = 0.5, level = 0.16) {
      const f = NOTE[note] || note;
      this.tone(f, at, length, 'sine', level);
      this.tone(f * 2, at, length * 0.6, 'triangle', level * 0.28);
      this.tone(f * 4, at, length * 0.22, 'sine', level * 0.2);
    }

    tune(notes, gap, length, level) {
      notes.forEach((n, i) => n && this.bell(n, i * gap, length, level));
    }

    pop() { this.tone(380, 0, 0.1, 'sine', 0.16, 760); }
    select() { this.tune(['C5', 'G5'], 0.07, 0.3, 0.14); }
    go() { this.tune(['C5', 'E5', 'G5', 'C6'], 0.06, 0.34, 0.14); }
    color(index) { this.bell(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][index % 6], 0, 0.22, 0.11); }
    undo() { this.tone(620, 0, 0.13, 'sine', 0.13, 330); }
    swish() { this.tone(300, 0, 0.26, 'sine', 0.09, 900); }
    turn() { this.tune(['G4', 'C5', 'E5'], 0.16, 0.6, 0.13); }
    tick() { this.tone(660, 0, 0.06, 'sine', 0.07, 560); }
    timeUp() { this.tune(['E5', 'C5', 'G4'], 0.2, 0.7, 0.13); }
    gentle() { this.tune(['C5', 'E5', 'A5', 'G5'], 0.14, 0.6, 0.12); }
    correct() { this.tune(['G4', 'C5', 'E5', 'G5', null, 'E5', 'G5', 'C6'], 0.085, 0.5, 0.16); }
    star(index = 0) { this.tune([['E6', 'G5'], ['G6', 'C6']][index % 2], 0.05, 0.7, 0.15); }
    rise(step) { this.tune([['C4', 'G4'], ['E4', 'C5'], ['G4', 'E5']][step % 3], 0.05, 0.6, 0.16); }
    fanfare() {
      this.tune(['C5', 'C5', 'C5', 'E5', null, 'G5', null, 'E5', 'G5', 'C6'], 0.12, 0.6, 0.16);
      this.tune(['C4', null, null, 'G3', null, 'C4', null, null, null, 'C4'], 0.12, 0.7, 0.13);
    }
  }

  const native = () => window.DoodleVoice || null;
  const Voice = {
    enabled: read(VOICE_KEY) !== '0',
    get available() {
      try { return !!native() && native().isReady(); } catch (e) { return false; }
    },
    setEnabled(on) {
      this.enabled = !!on;
      write(VOICE_KEY, on ? '1' : '0');
      if (!on) this.stop();
    },
    say(text) {
      if (!this.enabled || window.SoundFX.muted || !this.available) return;
      native().speak(text);
    },
    stop() {
      try { native()?.stop(); } catch (e) {}
    }
  };

  window.Voice = Voice;
  window.SoundFX = new SoundFX();
})();
