/**
 * Gentle Web Audio API music-box synthesizer for Phase 0 prototype.
 * Allows real, pleasant lullaby/storytelling sound playback on Play/Preview
 * without relying on external media servers or final HLS assets.
 */
class StorybookAudioSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;

  private readonly scales = [
    [261.63, 329.63, 392.0, 523.25, 392.0, 329.63], // C major calm
    [293.66, 349.23, 440.0, 587.33, 440.0, 349.23], // D minor dreamy
    [246.94, 329.63, 392.0, 493.88, 392.0, 329.63], // E minor night
  ];

  start(seed = 0, rate = 1) {
    this.stop();
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const scale = this.scales[Math.abs(seed) % this.scales.length];
    const intervalMs = Math.round(700 / Math.max(0.75, Math.min(1.5, rate)));

    const playNote = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const freq = scale[this.step % scale.length];
      this.step += 1;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    };

    playNote();
    this.timer = window.setInterval(playNote, intervalMs);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const storybookSynth = new StorybookAudioSynth();
