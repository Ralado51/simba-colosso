    class AudioEngine {
      constructor(saveMgr) {
        this.saveMgr = saveMgr;
        this.ctx = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.compressor = null;
        this.analyser = null;
        this.noiseBuffer = null;

        this.activeTrackId = saveMgr.data.equippedTrack || 'valquiria';
        this.savedTrackId = this.activeTrackId;
        this.isPlayingMusic = false;
        this.intense = false;
        this.stepIndex = 0;
        this.nextNoteTime = 0;
        this.schedulerTimer = null;
        this.lastHitSfxTime = 0;
        this.lastCoinSfxTime = 0;
        this.lastEvoShotTime = 0;
        this.fftBins = new Uint8Array(32);
      }

      ensureContext() {
        if (this.ctx) {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          return true;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        try {
          this.ctx = new AudioCtx();
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -16;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 6;
          this.compressor.attack.value = 0.005;
          this.compressor.release.value = 0.15;

          this.masterGain = this.ctx.createGain();
          this.musicGain = this.ctx.createGain();
          this.sfxGain = this.ctx.createGain();
          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 64;
          this.analyser.smoothingTimeConstant = 0.78;

          this.musicGain.connect(this.analyser);
          this.analyser.connect(this.compressor);
          this.sfxGain.connect(this.compressor);
          this.compressor.connect(this.masterGain);
          this.masterGain.connect(this.ctx.destination);

          // Pre-build 1 second white-noise buffer for drums/barks/wind
          const len = this.ctx.sampleRate;
          this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
          }

          this.applyVolumes();
          return true;
        } catch (err) {
          this.ctx = null;
          return false;
        }
      }

      unlock(autoStartMusic = false) {
        const ok = this.ensureContext();
        if (ok && autoStartMusic && !this.isPlayingMusic) {
          this.startMusic();
        }
      }

      applyVolumes() {
        if (!this.ctx || !this.masterGain) return;
        const s = this.saveMgr.data.settings;
        const now = this.ctx.currentTime;
        const m = s.muted ? 0 : MathUtil.clamp(s.masterVol, 0, 1);
        this.masterGain.gain.setTargetAtTime(m, now, 0.02);
        this.musicGain.gain.setTargetAtTime(MathUtil.clamp(s.musicVol, 0, 1) * 0.42, now, 0.02);
        this.sfxGain.gain.setTargetAtTime(MathUtil.clamp(s.sfxVol, 0, 1) * 0.68, now, 0.02);
      }

      getTrackObj(id) {
        return GAME_DATA.TRACKS.find(t => t.id === id) || GAME_DATA.TRACKS[0];
      }

      setTrack(trackId) {
        this.activeTrackId = trackId;
        this.savedTrackId = trackId;
      }

      previewTrack(trackId) {
        this.activeTrackId = trackId;
        if (this.ensureContext() && !this.isPlayingMusic) {
          this.startMusic();
        }
      }

      restoreTrack() {
        this.activeTrackId = this.savedTrackId || this.saveMgr.data.equippedTrack || 'valquiria';
      }

      setIntensity(flag) {
        this.intense = !!flag;
      }

      startMusic() {
        if (!this.ensureContext()) return;
        if (this.isPlayingMusic) return;
        this.isPlayingMusic = true;
        this.stepIndex = 0;
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        this.schedulerTimer = setInterval(() => this.scheduleLoop(), 25);
      }

      stopMusic() {
        this.isPlayingMusic = false;
        if (this.schedulerTimer) {
          clearInterval(this.schedulerTimer);
          this.schedulerTimer = null;
        }
      }

      toggleMusic() {
        if (this.isPlayingMusic) {
          this.stopMusic();
        } else {
          this.startMusic();
        }
        return this.isPlayingMusic;
      }

      scheduleLoop() {
        if (!this.ctx || !this.isPlayingMusic) return;
        const track = this.getTrackObj(this.activeTrackId);
        const bpm = track.bpm + (this.intense ? 8 : 0);
        const stepDur = 60 / bpm / 4; // 16th note
        while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
          this.playTrackStep(track, this.stepIndex, this.nextNoteTime, stepDur);
          this.nextNoteTime += stepDur;
          this.stepIndex = (this.stepIndex + 1) % 64;
        }
      }

      playTrackStep(track, step, time, stepDur) {
        const barStep = step % 16;
        const barIndex = Math.floor(step / 16) % 4;
        const chordIdx = Math.floor(step / 8) % track.bassProg.length;
        const bassFreq = track.bassProg[chordIdx];

        // Kick drum
        const kickPattern = track.id === 'metal'
          ? (barStep % 2 === 0 && barStep < 8) || barStep === 8 || barStep === 12
          : (track.id === 'bossa' ? (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 10 || barStep === 14) : barStep % 4 === 0);
        if (kickPattern || (this.intense && barStep % 4 === 0)) {
          this.trigKick(time, track.id === 'metal' ? 0.36 : 0.28);
        }

        // Snare / Rim
        const snarePattern = track.id === 'bossa'
          ? (barStep === 4 || barStep === 11)
          : (barStep === 4 || barStep === 12);
        if (snarePattern) {
          this.trigSnare(time, track.id === 'bossa' ? 0.08 : 0.16);
        }

        // Hi-hat
        if (barStep % 2 === 1 || (this.intense && barStep % 2 === 0)) {
          this.trigHat(time, barStep % 4 === 2 ? 0.07 : 0.04);
        }

        // Bassline
        const playBass = track.id === 'synthwave'
          ? true
          : (track.id === 'bossa' ? (barStep === 0 || barStep === 3 || barStep === 8 || barStep === 11) : (barStep % 2 === 0));
        if (playBass) {
          const oct = (track.id === 'synthwave' && barStep % 2 === 1) ? 2 : 1;
          this.trigTone(bassFreq * oct, time, stepDur * 1.4, track.bassWave, 0.14, 480);
        }

        // Lead / Melody
        const patIdx = track.leadPattern[barStep];
        if (patIdx >= 0) {
          const shift = (barIndex === 2) ? 1 : (barIndex === 3 ? -1 : 0);
          const idx = MathUtil.clamp(patIdx + shift, 0, track.scale.length - 1);
          const freq = track.scale[idx];
          this.trigTone(freq, time, stepDur * 1.6, track.wave, 0.12, 2400);
          if (this.intense && barStep % 2 === 0) {
            this.trigTone(freq * 2, time, stepDur * 0.9, 'triangle', 0.055, 3400);
          }
        }

        // Arpeggio / Harmony sparkle on even beats
        if (barStep % 4 === 0 || (this.intense && barStep % 2 === 0)) {
          const arpNote = track.scale[(barStep + barIndex) % track.scale.length] * (track.id === 'opera' ? 1.5 : 1);
          this.trigTone(arpNote, time, stepDur * 1.1, 'sine', 0.055, 2800);
        }
      }

      trigTone(freq, time, dur, type, vol, cutoff = 2200) {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      }

      trigKick(time, vol = 0.3) {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, time);
        osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + 0.16);
      }

      trigSnare(time, vol = 0.14) {
        if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1750, time);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        src.start(time);
        src.stop(time + 0.12);
      }

      trigHat(time, vol = 0.05) {
        if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(6500, time);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        src.start(time);
        src.stop(time + 0.05);
      }

      getSpectrum(outArr) {
        const len = outArr.length;
        if (this.analyser && this.isPlayingMusic && !this.saveMgr.data.settings.muted) {
          this.analyser.getByteFrequencyData(this.fftBins);
          for (let i = 0; i < len; i++) {
            outArr[i] = this.fftBins[i % this.fftBins.length] / 255;
          }
          return true;
        }
        for (let i = 0; i < len; i++) outArr[i] *= 0.85;
        return false;
      }

      // ==================== SFX SYNTHESIZER ====================
      playBark(charged = false) {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        // High-pitched energetic chihuahua bark formant sweep!
        const base = charged ? 640 : 780 + Math.random() * 140;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(base * 0.72, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.035);
        osc.frequency.exponentialRampToValueAtTime(base * 0.65, now + (charged ? 0.22 : 0.11));

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(charged ? 1500 : 1950, now);
        filter.Q.value = 2.4;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(charged ? 0.34 : 0.18, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (charged ? 0.24 : 0.13));

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.26);

        if (charged) {
          this.trigSfxTone(190, now, 0.25, 'sine', 0.26);
        }
      }

      playCoin(combo = 1) {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        if (now - this.lastCoinSfxTime < 0.035) return;
        this.lastCoinSfxTime = now;
        const pitchBoost = Math.min(1.5, 1 + combo * 0.02);
        this.trigSfxTone(987.77 * pitchBoost, now, 0.07, 'sine', 0.14);
        this.trigSfxTone(1318.51 * pitchBoost, now + 0.045, 0.11, 'sine', 0.14);
      }

      playHit(crit = false, evolved = false) {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        if (!crit && !evolved && now - this.lastHitSfxTime < 0.045) return;
        if (evolved && now - this.lastHitSfxTime < 0.05) return;
        this.lastHitSfxTime = now;
        this.trigSfxTone(crit ? 520 : 240 + Math.random() * 80, now, crit ? 0.09 : 0.05, crit ? 'triangle' : 'square', crit ? 0.13 : 0.065);
        if (evolved) {
          this.trigSfxTone(crit ? 680 : 390, now, 0.11, 'triangle', 0.13);
          this.trigSfxTone(150, now, 0.09, 'sine', 0.12);
        }
      }

      playEvolvedShot() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        if (now - this.lastEvoShotTime < 0.14) return;
        this.lastEvoShotTime = now;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(330, now + 0.11);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.15);
        this.trigSfxTone(880, now + 0.02, 0.12, 'sine', 0.11);
      }

      playPerfectDodge() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        this.trigSfxTone(783.99, now, 0.09, 'triangle', 0.18);
        this.trigSfxTone(1174.66, now + 0.045, 0.11, 'triangle', 0.18);
        this.trigSfxTone(1567.98, now + 0.075, 0.12, 'sine', 0.13);
      }

      playDash() {
        if (!this.ensureContext() || !this.sfxGain || !this.noiseBuffer) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.exponentialRampToValueAtTime(2800, now + 0.15);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.2);
      }

      playFury() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [261.63, 329.63, 392.00, 523.25, 783.99].forEach((f, idx) => {
          this.trigSfxTone(f, now + idx * 0.045, 0.28, 'sawtooth', 0.14);
        });
      }

      playPropBreak() {
        if (!this.ensureContext() || !this.sfxGain || !this.noiseBuffer) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        src.start(now);
        src.stop(now + 0.15);
        this.trigSfxTone(180, now, 0.1, 'triangle', 0.15);
      }

      playLevelUp() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [392.00, 493.88, 587.33, 783.99].forEach((f, idx) => {
          this.trigSfxTone(f, now + idx * 0.065, 0.24, 'triangle', 0.17);
        });
      }

      playBossWarning() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        for (let i = 0; i < 3; i++) {
          const t = now + i * 0.24;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, t);
          osc.frequency.linearRampToValueAtTime(135, t + 0.2);
          gain.gain.setValueAtTime(0.22, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.23);
        }
      }

      playBuy() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.trigSfxTone(f, now + i * 0.04, 0.16, 'triangle', 0.15);
        });
      }

      playHurt() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.21);
      }

      playEvo() {
        if (!this.ensureContext() || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          this.trigSfxTone(f, now + i * 0.055, 0.3, 'triangle', 0.17);
        });
      }

      trigSfxTone(freq, time, dur, type, vol) {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      }
    }
