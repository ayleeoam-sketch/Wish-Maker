// Pure Web Audio API Christmas Music Box Synthesizer
// Zero external audio URLs; activates strictly on explicit user interaction.

type NoteStep = {
  freq: number; // Hz, 0 = rest
  beats: number;
  bass?: number;
};

const NOTE_FREQS: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  D3: 146.83,
  E3: 164.81,
};

// "We Wish You a Merry Christmas" + "Jingle Bells" gentle chorus medley
const MELODY_SEQUENCE: NoteStep[] = [
  // We Wish You a Merry Christmas
  { freq: NOTE_FREQS.D4, beats: 1, bass: NOTE_FREQS.G3 },
  { freq: NOTE_FREQS.G4, beats: 1, bass: NOTE_FREQS.G3 },
  { freq: NOTE_FREQS.G4, beats: 0.5 },
  { freq: NOTE_FREQS.A4, beats: 0.5 },
  { freq: NOTE_FREQS.G4, beats: 0.5 },
  { freq: NOTE_FREQS.Fs4, beats: 0.5 },
  { freq: NOTE_FREQS.E4, beats: 1, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.E4, beats: 1 },
  { freq: NOTE_FREQS.E4, beats: 1, bass: NOTE_FREQS.A3 },
  { freq: NOTE_FREQS.A4, beats: 1 },
  { freq: NOTE_FREQS.A4, beats: 0.5 },
  { freq: NOTE_FREQS.B4, beats: 0.5 },
  { freq: NOTE_FREQS.A4, beats: 0.5 },
  { freq: NOTE_FREQS.G4, beats: 0.5 },
  { freq: NOTE_FREQS.Fs4, beats: 1, bass: NOTE_FREQS.D3 },
  { freq: NOTE_FREQS.D4, beats: 1 },
  { freq: NOTE_FREQS.D4, beats: 1, bass: NOTE_FREQS.G3 },
  { freq: NOTE_FREQS.B4, beats: 1 },
  { freq: NOTE_FREQS.B4, beats: 0.5 },
  { freq: NOTE_FREQS.C5, beats: 0.5 },
  { freq: NOTE_FREQS.B4, beats: 0.5 },
  { freq: NOTE_FREQS.A4, beats: 0.5 },
  { freq: NOTE_FREQS.G4, beats: 1, bass: NOTE_FREQS.E3 },
  { freq: NOTE_FREQS.E4, beats: 1 },
  { freq: NOTE_FREQS.D4, beats: 0.5, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.D4, beats: 0.5 },
  { freq: NOTE_FREQS.E4, beats: 1 },
  { freq: NOTE_FREQS.A4, beats: 1, bass: NOTE_FREQS.D3 },
  { freq: NOTE_FREQS.Fs4, beats: 1 },
  { freq: NOTE_FREQS.G4, beats: 2, bass: NOTE_FREQS.G3 },
  { freq: 0, beats: 1 },

  // Jingle Bells Chorus
  { freq: NOTE_FREQS.E5, beats: 1, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.E5, beats: 1 },
  { freq: NOTE_FREQS.E5, beats: 2 },
  { freq: NOTE_FREQS.E5, beats: 1, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.E5, beats: 1 },
  { freq: NOTE_FREQS.E5, beats: 2 },
  { freq: NOTE_FREQS.E5, beats: 1, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.G5, beats: 1 },
  { freq: NOTE_FREQS.C5, beats: 1.5 },
  { freq: NOTE_FREQS.D5, beats: 0.5 },
  { freq: NOTE_FREQS.E5, beats: 3, bass: NOTE_FREQS.C3 },
  { freq: 0, beats: 1 },
  { freq: NOTE_FREQS.F5, beats: 1, bass: NOTE_FREQS.F3 },
  { freq: NOTE_FREQS.F5, beats: 1 },
  { freq: NOTE_FREQS.F5, beats: 1.5 },
  { freq: NOTE_FREQS.F5, beats: 0.5 },
  { freq: NOTE_FREQS.F5, beats: 1, bass: NOTE_FREQS.C3 },
  { freq: NOTE_FREQS.E5, beats: 1 },
  { freq: NOTE_FREQS.E5, beats: 1 },
  { freq: NOTE_FREQS.E5, beats: 0.5 },
  { freq: NOTE_FREQS.E5, beats: 0.5 },
  { freq: NOTE_FREQS.E5, beats: 1, bass: NOTE_FREQS.G3 },
  { freq: NOTE_FREQS.D5, beats: 1 },
  { freq: NOTE_FREQS.D5, beats: 1 },
  { freq: NOTE_FREQS.E5, beats: 1 },
  { freq: NOTE_FREQS.D5, beats: 2, bass: NOTE_FREQS.D3 },
  { freq: NOTE_FREQS.G5, beats: 2, bass: NOTE_FREQS.G3 },
  { freq: 0, beats: 1.5 },
];

class ChristmasMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private playing = false;
  private stepIndex = 0;
  private timerId: number | null = null;
  private readonly beatDurationMs = 370;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private triggerBellNote(freq: number, durationSec: number, volume: number): void {
    if (!this.ctx || !this.masterGain || freq <= 0) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.16, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.05);
    osc2.stop(now + durationSec + 0.05);
  }

  private scheduleNextStep = (): void => {
    if (!this.playing) return;

    const step = MELODY_SEQUENCE[this.stepIndex];
    const stepMs = step.beats * this.beatDurationMs;

    if (step.freq > 0) {
      this.triggerBellNote(step.freq, Math.max(0.55, step.beats * 0.48), 0.32);
    }
    if (step.bass && step.bass > 0) {
      this.triggerBellNote(step.bass, 1.15, 0.14);
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;
    this.timerId = window.setTimeout(this.scheduleNextStep, stepMs);
  };

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.playing) return true;

    this.playing = true;
    this.scheduleNextStep();
    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public playSparkleChime(): void {
    if (!this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const arpeggio = [NOTE_FREQS.C5, NOTE_FREQS.E5, NOTE_FREQS.G5, NOTE_FREQS.A5];
    arpeggio.forEach((freq, idx) => {
      window.setTimeout(() => {
        if (this.playing) {
          this.triggerBellNote(freq, 0.5, 0.18);
        }
      }, idx * 75);
    });
  }
}

export const christmasAudio = new ChristmasMusicBox();
