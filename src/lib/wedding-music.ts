import type { WeddingMusicPresetId } from '@/types/wedding';

export interface WeddingMusicPreset {
  id: WeddingMusicPresetId;
  title: string;
  subtitle: string;
  mood: string;
}

export const WEDDING_MUSIC_PRESETS: WeddingMusicPreset[] = [
  {
    id: 'canon-in-d',
    title: 'Canon in D (Pachelbel)',
    subtitle: 'Piano & Strings — Kinh điển lễ đường',
    mood: 'Trang trọng & Lãng mạn',
  },
  {
    id: 'romantic-ballad',
    title: 'Wedding Ballad (Piano & Strings)',
    subtitle: 'Nhịp 6/8 sâu lắng kiểu ballad đám cưới',
    mood: 'Ngọt ngào & Sâu lắng',
  },
  {
    id: 'bridal-chorus',
    title: 'Here Comes The Bride (Wagner)',
    subtitle: 'Khúc rước dâu truyền thống kinh điển',
    mood: 'Thiêng liêng & Ấm áp',
  },
  {
    id: 'wedding-march',
    title: 'Hành Khúc Đám Cưới (Mendelssohn)',
    subtitle: 'Giai điệu chúc phúc rộn ràng, tươi sáng',
    mood: 'Hân hoan & Rực rỡ',
  },
  {
    id: 'love-waltz',
    title: 'Hộp Nhạc Tình Yêu (Love Waltz)',
    subtitle: 'Celesta nhịp 3/4 nhẹ nhàng, mộng mơ',
    mood: 'Dịu dàng & Cổ tích',
  },
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const NOTE_MAP: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

function noteToFreq(note: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note);
  if (!match) return 440;
  const semitone = NOTE_MAP[match[1]] ?? 0;
  const octave = parseInt(match[2], 10);
  return midiToFreq((octave + 1) * 12 + semitone);
}

interface SequenceStep {
  melody?: string[];
  bass?: string[];
  pad?: string[];
  durationBeats: number;
}

interface SongDefinition {
  stepMs: number;
  timbre: 'piano-strings' | 'organ-piano' | 'bright-piano' | 'music-box';
  steps: SequenceStep[];
}

const SONGS: Record<WeddingMusicPresetId, SongDefinition> = {
  'canon-in-d': {
    stepMs: 420,
    timbre: 'piano-strings',
    steps: [
      { bass: ['D3', 'A3'], melody: ['F#5'], pad: ['D4', 'F#4', 'A4'], durationBeats: 2 },
      { melody: ['A4'], durationBeats: 1.5 },
      { bass: ['A2', 'E3'], melody: ['E5'], pad: ['C#4', 'E4', 'A4'], durationBeats: 2 },
      { melody: ['A4'], durationBeats: 1.5 },
      { bass: ['B2', 'F#3'], melody: ['D5'], pad: ['B3', 'D4', 'F#4'], durationBeats: 2 },
      { melody: ['F#4'], durationBeats: 1.5 },
      { bass: ['F#2', 'C#3'], melody: ['C#5'], pad: ['A3', 'C#4', 'F#4'], durationBeats: 2 },
      { melody: ['A4'], durationBeats: 1.5 },
      { bass: ['G2', 'D3'], melody: ['B4'], pad: ['G3', 'B3', 'D4'], durationBeats: 2 },
      { melody: ['D4'], durationBeats: 1.5 },
      { bass: ['D2', 'A2'], melody: ['A4'], pad: ['F#3', 'A3', 'D4'], durationBeats: 2 },
      { melody: ['F#4'], durationBeats: 1.5 },
      { bass: ['G2', 'D3'], melody: ['B4'], pad: ['G3', 'B3', 'D4'], durationBeats: 2 },
      { melody: ['D5'], durationBeats: 1.5 },
      { bass: ['A2', 'E3'], melody: ['C#5'], pad: ['A3', 'C#4', 'E4'], durationBeats: 2 },
      { melody: ['E5'], durationBeats: 1.5 },

      { bass: ['D3', 'A3'], melody: ['F#5'], pad: ['D4', 'A4'], durationBeats: 1.3 },
      { melody: ['D5'], durationBeats: 1.2 },
      { bass: ['A2', 'E3'], melody: ['E5'], pad: ['C#4', 'A4'], durationBeats: 1.3 },
      { melody: ['C#5'], durationBeats: 1.2 },
      { bass: ['B2', 'F#3'], melody: ['D5'], pad: ['B3', 'F#4'], durationBeats: 1.3 },
      { melody: ['F#5'], durationBeats: 1.2 },
      { bass: ['F#2', 'C#3'], melody: ['A5'], pad: ['A3', 'C#4'], durationBeats: 1.3 },
      { melody: ['F#5'], durationBeats: 1.2 },
      { bass: ['G2', 'D3'], melody: ['G5'], pad: ['G3', 'B3', 'D4'], durationBeats: 1.3 },
      { melody: ['F#5'], durationBeats: 1.2 },
      { bass: ['D2', 'A2'], melody: ['E5'], pad: ['F#3', 'A3', 'D4'], durationBeats: 1.3 },
      { melody: ['D5'], durationBeats: 1.2 },
      { bass: ['G2', 'D3'], melody: ['B4'], pad: ['G3', 'B3', 'D4'], durationBeats: 1.3 },
      { melody: ['D5'], durationBeats: 1.2 },
      { bass: ['A2', 'E3'], melody: ['C#5'], pad: ['A3', 'C#4', 'E4'], durationBeats: 1.5 },
      { melody: ['E5'], durationBeats: 1.5 },
    ],
  },

  'romantic-ballad': {
    stepMs: 360,
    timbre: 'piano-strings',
    steps: [
      { bass: ['C3'], melody: ['E5'], pad: ['C4', 'E4', 'G4'], durationBeats: 2.2 },
      { melody: ['G4'], durationBeats: 1.2 },
      { melody: ['D5'], durationBeats: 1.4 },
      { melody: ['C5'], durationBeats: 1.8 },
      { melody: ['G4'], durationBeats: 1.2 },
      { melody: ['E4'], durationBeats: 1.4 },

      { bass: ['B2'], melody: ['D5'], pad: ['B3', 'D4', 'G4'], durationBeats: 2.2 },
      { melody: ['G4'], durationBeats: 1.2 },
      { melody: ['B4'], durationBeats: 1.4 },
      { melody: ['D5'], durationBeats: 1.8 },
      { melody: ['E5'], durationBeats: 1.4 },
      { melody: ['D5'], durationBeats: 1.4 },

      { bass: ['A2'], melody: ['C5'], pad: ['A3', 'C4', 'E4'], durationBeats: 2.2 },
      { melody: ['E4'], durationBeats: 1.2 },
      { melody: ['A4'], durationBeats: 1.4 },
      { melody: ['B4'], durationBeats: 1.4 },
      { melody: ['C5'], durationBeats: 1.6 },
      { melody: ['E5'], durationBeats: 1.6 },

      { bass: ['F2', 'C3'], melody: ['F5'], pad: ['F3', 'A3', 'C4'], durationBeats: 2.2 },
      { melody: ['E5'], durationBeats: 1.4 },
      { melody: ['D5'], durationBeats: 1.4 },
      { bass: ['G2', 'D3'], melody: ['D5'], pad: ['G3', 'B3', 'D4'], durationBeats: 2.2 },
      { melody: ['E5'], durationBeats: 1.4 },
      { melody: ['C5'], durationBeats: 2.4 },
    ],
  },

  'bridal-chorus': {
    stepMs: 430,
    timbre: 'organ-piano',
    steps: [
      { bass: ['F2', 'C3'], melody: ['C5'], pad: ['F3', 'A3', 'C4'], durationBeats: 1.6 },
      { melody: ['F5'], durationBeats: 1.3 },
      { melody: ['F5'], durationBeats: 0.9 },
      { bass: ['F2', 'C3'], melody: ['F5'], pad: ['F3', 'A3', 'C4'], durationBeats: 2.6 },

      { bass: ['C3', 'G3'], melody: ['C5'], pad: ['E3', 'G3', 'C4'], durationBeats: 1.6 },
      { melody: ['G5'], durationBeats: 1.3 },
      { melody: ['E5'], durationBeats: 0.9 },
      { bass: ['F2', 'C3'], melody: ['F5'], pad: ['F3', 'A3', 'C4'], durationBeats: 2.6 },

      { bass: ['F2', 'C3'], melody: ['C5'], pad: ['F3', 'A3', 'C4'], durationBeats: 1.4 },
      { melody: ['F5'], durationBeats: 1.2 },
      { bass: ['Bb2', 'F3'], melody: ['Bb5'], pad: ['D4', 'F4', 'Bb4'], durationBeats: 1.4 },
      { melody: ['A5'], durationBeats: 1.2 },
      { bass: ['C3', 'G3'], melody: ['G5'], pad: ['E4', 'G4', 'C5'], durationBeats: 1.2 },
      { melody: ['F5'], durationBeats: 1.2 },
      { melody: ['E5'], durationBeats: 1.2 },
      { bass: ['C3', 'G3'], melody: ['G5'], pad: ['E3', 'G3', 'C4'], durationBeats: 2.4 },
    ],
  },

  'wedding-march': {
    stepMs: 310,
    timbre: 'bright-piano',
    steps: [
      { bass: ['C3', 'G3'], melody: ['C5'], durationBeats: 0.8 },
      { melody: ['C5'], durationBeats: 0.8 },
      { melody: ['C5'], durationBeats: 0.8 },
      { bass: ['C3', 'G3'], melody: ['C5'], pad: ['E4', 'G4', 'C5'], durationBeats: 2.4 },

      { bass: ['C3', 'G3'], melody: ['C5'], durationBeats: 0.8 },
      { melody: ['C5'], durationBeats: 0.8 },
      { melody: ['C5'], durationBeats: 0.8 },
      { bass: ['C3', 'G3'], melody: ['C5'], pad: ['E4', 'G4', 'C5'], durationBeats: 2.2 },

      { bass: ['C3', 'G3'], melody: ['E5'], pad: ['C4', 'E4', 'G4'], durationBeats: 1.6 },
      { melody: ['E5'], durationBeats: 1.1 },
      { melody: ['E5'], durationBeats: 1.1 },
      { bass: ['G2', 'D3'], melody: ['G5'], pad: ['B3', 'D4', 'G4'], durationBeats: 1.8 },
      { melody: ['F5'], durationBeats: 1.1 },
      { melody: ['E5'], durationBeats: 1.1 },
      { bass: ['F2', 'C3'], melody: ['D5'], pad: ['F3', 'A3', 'C4'], durationBeats: 1.4 },
      { bass: ['G2', 'D3'], melody: ['E5'], pad: ['G3', 'B3', 'D4'], durationBeats: 1.4 },
      { bass: ['C3', 'G3'], melody: ['C5'], pad: ['C4', 'E4', 'G4'], durationBeats: 2.6 },
    ],
  },

  'love-waltz': {
    stepMs: 390,
    timbre: 'music-box',
    steps: [
      { bass: ['F3'], melody: ['A5'], durationBeats: 1.8 },
      { pad: ['A4', 'C5'], melody: ['G5'], durationBeats: 1.4 },
      { pad: ['A4', 'C5'], melody: ['F5'], durationBeats: 1.4 },

      { bass: ['E3'], melody: ['G5'], durationBeats: 1.8 },
      { pad: ['G4', 'C5'], melody: ['E5'], durationBeats: 1.4 },
      { pad: ['G4', 'C5'], melody: ['C5'], durationBeats: 1.4 },

      { bass: ['D3'], melody: ['F5'], durationBeats: 1.8 },
      { pad: ['F4', 'A4'], melody: ['E5'], durationBeats: 1.4 },
      { pad: ['F4', 'A4'], melody: ['D5'], durationBeats: 1.4 },

      { bass: ['Bb2'], melody: ['D5'], durationBeats: 1.8 },
      { pad: ['D4', 'F4'], melody: ['F5'], durationBeats: 1.4 },
      { bass: ['C3'], melody: ['E5'], pad: ['G4', 'C5'], durationBeats: 2.2 },
    ],
  },
};

export class WeddingMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private stepIdx = 0;
  private currentPreset: WeddingMusicPresetId | null = null;
  private volume = 0.75;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume * 0.42, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    durationSec: number,
    gainPeak: number,
    voice: 'melody' | 'bass' | 'pad',
    timbre: SongDefinition['timbre']
  ) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    if (voice === 'pad') {
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.003, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.22);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.45);
    } else if (timbre === 'music-box') {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 3, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.3);
    } else if (timbre === 'organ-piano') {
      osc1.type = voice === 'melody' ? 'triangle' : 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1750, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.25);
    } else {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(timbre === 'bright-piano' ? 2300 : 1650, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.028);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.35);
    }

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(voice === 'pad' ? 0.55 : 0.22, now);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    const stopAt = now + durationSec + 0.55;
    osc1.start(now);
    osc2.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  public setVolume(vol: number) {
    this.volume = Math.min(1, Math.max(0.1, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.06);
    }
  }

  public play(presetId: WeddingMusicPresetId, volume?: number) {
    if (typeof volume === 'number') {
      this.volume = Math.min(1, Math.max(0.1, volume));
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.setVolume(this.volume);

    if (this.currentPreset !== presetId) {
      this.stopTimerOnly();
      this.stepIdx = 0;
      this.currentPreset = presetId;
    }

    const song = SONGS[presetId] ?? SONGS['canon-in-d'];

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const step = song.steps[this.stepIdx % song.steps.length];
      const durSec = (step.durationBeats * song.stepMs) / 1000;

      if (step.melody) {
        for (const n of step.melody) {
          this.playTone(this.ctx, noteToFreq(n), durSec, 0.24, 'melody', song.timbre);
        }
      }
      if (step.bass) {
        for (const n of step.bass) {
          this.playTone(this.ctx, noteToFreq(n), durSec * 1.4, 0.16, 'bass', song.timbre);
        }
      }
      if (step.pad) {
        for (const n of step.pad) {
          this.playTone(this.ctx, noteToFreq(n), durSec * 1.5, 0.06, 'pad', song.timbre);
        }
      }
      this.stepIdx += 1;
    };

    if (this.timerId === null) {
      tick();
      this.timerId = window.setInterval(tick, song.stepMs);
    }
  }

  private stopTimerOnly() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public stop() {
    this.stopTimerOnly();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  public dispose() {
    this.stopTimerOnly();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
