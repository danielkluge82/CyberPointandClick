/**
 * Atmospheric dark ("noir / cyberpunk") background music controller
 * using Web Audio API processing on top of the uploaded Für Elise MP3.
 */

const TRACK_URL =
  `${import.meta.env.BASE_URL}assets/aistudio/Classicals.de_-_Beethoven_-_F_r_Elise_-_Bagatelle_No._25_in_A_Minor__WoO_59__1___1__dd26cf7e.mp3`;

class DarkBackgroundMusic {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private initialized: boolean = false;
  private isPlayingWanted: boolean = true;
  private isActuallyPlaying: boolean = false;
  private unlockBound: boolean = false;
  private onStateChangeListeners = new Set<(playing: boolean) => void>();

  private notify() {
    this.onStateChangeListeners.forEach((cb) => cb(this.isActuallyPlaying));
  }

  public subscribe(listener: (playing: boolean) => void): () => void {
    this.onStateChangeListeners.add(listener);
    listener(this.isActuallyPlaying);
    return () => {
      this.onStateChangeListeners.delete(listener);
    };
  }

  private setupAudioGraph() {
    if (this.initialized || typeof window === 'undefined') return;

    const audio = new Audio(TRACK_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';

    // Lower speed & pitch together (~2.2 semitones darker, slower brooding tempo)
    audio.playbackRate = 0.88;
    const pitchAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
      mozPreservesPitch?: boolean;
    };
    if ('preservesPitch' in pitchAudio) pitchAudio.preservesPitch = false;
    if ('webkitPreservesPitch' in pitchAudio) pitchAudio.webkitPreservesPitch = false;
    if ('mozPreservesPitch' in pitchAudio) pitchAudio.mozPreservesPitch = false;

    audio.addEventListener('play', () => {
      this.isActuallyPlaying = true;
      this.notify();
    });
    audio.addEventListener('pause', () => {
      this.isActuallyPlaying = false;
      this.notify();
    });

    this.audio = audio;
    this.initialized = true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      // Fallback if Web Audio API is unavailable
      audio.volume = 0.28;
      return;
    }

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const source = ctx.createMediaElementSource(audio);

      // 1. Warm dark sub-bass emphasis
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 155;
      lowShelf.gain.value = 4.5;

      // 2. Muffled rain-soaked low-pass filter to remove bright concert sparkle
      const mainLowPass = ctx.createBiquadFilter();
      mainLowPass.type = 'lowpass';
      mainLowPass.frequency.value = 1120;
      mainLowPass.Q.value = 0.85;

      // 3. Soft upper-mid scoop for smoky noir atmosphere
      const midScoop = ctx.createBiquadFilter();
      midScoop.type = 'peaking';
      midScoop.frequency.value = 2100;
      midScoop.Q.value = 0.9;
      midScoop.gain.value = -4.5;

      // Dry path
      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.82;

      // 4. Haunting dark feedback echo/reverb network
      const delayPrimary = ctx.createDelay(1.5);
      delayPrimary.delayTime.value = 0.27;

      const delaySecondary = ctx.createDelay(1.5);
      delaySecondary.delayTime.value = 0.43;

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 640;
      echoFilter.Q.value = 0.7;

      const feedbackGain = ctx.createGain();
      feedbackGain.gain.value = 0.36;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.34;

      // Subtle tape-drift LFO on the echo tail only (eerie analog noir shimmer)
      const driftLfo = ctx.createOscillator();
      driftLfo.type = 'sine';
      driftLfo.frequency.value = 0.16;
      const driftDepth = ctx.createGain();
      driftDepth.gain.value = 0.0028;
      driftLfo.connect(driftDepth);
      driftDepth.connect(delayPrimary.delayTime);
      driftLfo.start();

      // Gentle master dynamics & comfortable background volume
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.25;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.34;
      this.masterGain = masterGain;

      // Wire filter chain
      source.connect(lowShelf);
      lowShelf.connect(mainLowPass);
      mainLowPass.connect(midScoop);

      // Dry branch
      midScoop.connect(dryGain);
      dryGain.connect(compressor);

      // Dark reverberant echo branch
      midScoop.connect(delayPrimary);
      delayPrimary.connect(echoFilter);
      echoFilter.connect(delaySecondary);
      delaySecondary.connect(feedbackGain);
      feedbackGain.connect(delayPrimary);

      echoFilter.connect(wetGain);
      delaySecondary.connect(wetGain);
      wetGain.connect(compressor);

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch {
      // Fallback to direct element playback if Web Audio routing fails
      audio.volume = 0.28;
    }
  }

  private bindAutoplayUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const handleFirstGesture = () => {
      if (!this.isPlayingWanted) {
        this.unbindAutoplayUnlock(handleFirstGesture);
        return;
      }
      void this.tryPlayNow().then((started) => {
        if (started) {
          this.unbindAutoplayUnlock(handleFirstGesture);
        }
      });
    };

    this.gestureHandler = handleFirstGesture;
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true, capture: true });
  }

  private gestureHandler: (() => void) | null = null;

  private unbindAutoplayUnlock(handler: () => void) {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', handler, { capture: true });
    window.removeEventListener('keydown', handler, { capture: true });
    this.unlockBound = false;
    this.gestureHandler = null;
  }

  private async tryPlayNow(): Promise<boolean> {
    this.setupAudioGraph();
    if (!this.audio) return false;

    if (!this.audio.paused && (!this.ctx || this.ctx.state === 'running')) {
      this.isActuallyPlaying = true;
      this.notify();
      return true;
    }

    try {
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0.001, now);
        this.masterGain.gain.linearRampToValueAtTime(0.34, now + 1.2);
      }
      await this.audio.play();
      return true;
    } catch {
      return false;
    }
  }

  public async setEnabled(enabled: boolean) {
    this.isPlayingWanted = enabled;
    if (enabled) {
      const started = await this.tryPlayNow();
      if (!started) {
        this.bindAutoplayUnlock();
      } else if (this.gestureHandler) {
        this.unbindAutoplayUnlock(this.gestureHandler);
      }
    } else {
      if (this.gestureHandler) {
        this.unbindAutoplayUnlock(this.gestureHandler);
      }
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
      this.isActuallyPlaying = false;
      this.notify();
    }
  }

  public isWanted(): boolean {
    return this.isPlayingWanted;
  }

  public isPlaying(): boolean {
    return this.isActuallyPlaying;
  }
}

export const backgroundMusic = new DarkBackgroundMusic();
