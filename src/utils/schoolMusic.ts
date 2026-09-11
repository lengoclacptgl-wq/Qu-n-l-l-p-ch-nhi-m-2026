// Web Audio API Synthesizer for "Mỗi ngày đến trường là một niềm vui"
// Produces a sweet, cheerful chime / music box melody suited for a school environment

class SchoolMusicEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private timerId: number | null = null;
  private volume: number = 0.35;
  private currentNoteIndex: number = 0;
  private onStateChange?: (playing: boolean) => void;

  // Melody notes for "Mỗi ngày đến trường là một ngày vui"
  // Frequency in Hz, note duration in seconds, beat delay
  private melody: Array<{ note: number; dur: number; type?: 'melody' | 'chord' }> = [
    // Phrase 1: "Mỗi ngày đến trường là một ngày vui..."
    { note: 392.00, dur: 0.35 }, // G4
    { note: 523.25, dur: 0.35 }, // C5
    { note: 587.33, dur: 0.35 }, // D5
    { note: 659.25, dur: 0.60 }, // E5
    { note: 783.99, dur: 0.50 }, // G5
    { note: 659.25, dur: 0.40 }, // E5
    { note: 587.33, dur: 0.40 }, // D5
    { note: 523.25, dur: 0.70 }, // C5

    // Phrase 2: "Tiếng chim hót reo vang lừng..."
    { note: 659.25, dur: 0.35 }, // E5
    { note: 587.33, dur: 0.35 }, // D5
    { note: 523.25, dur: 0.35 }, // C5
    { note: 440.00, dur: 0.50 }, // A4
    { note: 523.25, dur: 0.40 }, // C5
    { note: 587.33, dur: 0.80 }, // D5

    // Phrase 3: "Dưới bóng cây xanh ngôi trường yêu dấu..."
    { note: 392.00, dur: 0.35 }, // G4
    { note: 523.25, dur: 0.35 }, // C5
    { note: 587.33, dur: 0.35 }, // D5
    { note: 659.25, dur: 0.50 }, // E5
    { note: 783.99, dur: 0.40 }, // G5
    { note: 880.00, dur: 0.50 }, // A5
    { note: 783.99, dur: 0.40 }, // G5
    { note: 659.25, dur: 0.70 }, // E5

    // Phrase 4: "Bao bạn bè cùng thầy cô mến thương..."
    { note: 659.25, dur: 0.35 }, // E5
    { note: 783.99, dur: 0.35 }, // G5
    { note: 587.33, dur: 0.40 }, // D5
    { note: 659.25, dur: 0.40 }, // E5
    { note: 523.25, dur: 0.90 }, // C5

    // Phrase 5: Điệp khúc rộn ràng
    { note: 783.99, dur: 0.35 }, // G5
    { note: 880.00, dur: 0.40 }, // A5
    { note: 783.99, dur: 0.35 }, // G5
    { note: 659.25, dur: 0.50 }, // E5
    { note: 523.25, dur: 0.40 }, // C5
    { note: 587.33, dur: 0.60 }, // D5

    // Phrase 6: Kết câu vui tươi
    { note: 659.25, dur: 0.35 }, // E5
    { note: 587.33, dur: 0.35 }, // D5
    { note: 523.25, dur: 0.40 }, // C5
    { note: 440.00, dur: 0.40 }, // A4
    { note: 392.00, dur: 0.40 }, // G4
    { note: 523.25, dur: 1.10 }, // C5 (kết ngân)
  ];

  constructor() {
    // Lazy audio context initialization to comply with browser autoplay policies
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setListener(cb: (playing: boolean) => void) {
    this.onStateChange = cb;
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    this.initContext();
    if (!this.ctx) return;

    this.isPlaying = true;
    this.currentNoteIndex = 0;
    if (this.onStateChange) this.onStateChange(true);
    this.playNextNote();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.onStateChange) this.onStateChange(false);
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public setVolumeLevel(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  public getVolumeLevel(): number {
    return this.volume;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'triangle', gainFactor = 1) {
    if (!this.ctx || this.volume <= 0) return;

    try {
      const now = this.ctx.currentTime;

      // Primary tone
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Soft harmonic tone for chime/vibraphone warmth
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now); // 1 octave overtone

      const peakGain = this.volume * 0.4 * gainFactor;

      // Bell-like attack and soft decay envelope
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.15);

      gain2.gain.setValueAtTime(0, now);
      gain2.gain.linearRampToValueAtTime(peakGain * 0.25, now + 0.02);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.7);

      osc.connect(gain);
      osc2.connect(gain2);

      gain.connect(this.ctx.destination);
      gain2.connect(this.ctx.destination);

      osc.start(now);
      osc2.start(now);

      osc.stop(now + duration + 0.2);
      osc2.stop(now + duration + 0.2);
    } catch (e) {
      console.warn('Audio play tone error', e);
    }
  }

  private playNextNote() {
    if (!this.isPlaying || !this.ctx) return;

    const item = this.melody[this.currentNoteIndex];
    if (item) {
      // Main melody
      this.playTone(item.note, item.dur, 'triangle', 1);

      // Light acoustic bass note at start of phrases
      if (this.currentNoteIndex % 4 === 0) {
        this.playTone(item.note / 2, item.dur * 1.5, 'sine', 0.6);
      }

      // Progress to next note
      const delayMs = item.dur * 1000 * 0.88; // Slight legato tempo (~105 BPM)
      this.currentNoteIndex++;

      if (this.currentNoteIndex >= this.melody.length) {
        // Loop after a brief, peaceful breath
        this.currentNoteIndex = 0;
        this.timerId = window.setTimeout(() => {
          this.playNextNote();
        }, 1200);
      } else {
        this.timerId = window.setTimeout(() => {
          this.playNextNote();
        }, delayMs);
      }
    }
  }
}

export const schoolMusic = new SchoolMusicEngine();
