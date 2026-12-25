let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  slideTo?: number,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  tap(enabled: boolean) {
    if (!enabled) return;
    playTone(520, 0.06, 'triangle', 0.05, 680);
  },
  themeSwitch(enabled: boolean) {
    if (!enabled) return;
    playTone(300, 0.14, 'sine', 0.05, 580);
    playTone(460, 0.12, 'triangle', 0.035, 760, 0.04);
  },
  equip(enabled: boolean) {
    if (!enabled) return;
    playTone(420, 0.08, 'triangle', 0.06, 840);
    playTone(840, 0.12, 'sine', 0.05, 1080, 0.05);
  },
  buy(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'triangle', 0.07);
    playTone(659.25, 0.12, 'triangle', 0.07, undefined, 0.06);
    playTone(1046.5, 0.22, 'sine', 0.08, undefined, 0.12);
  },
  hit(enabled: boolean, combo: number, perfect: boolean) {
    if (!enabled) return;
    const base = 440 * Math.pow(1.09, Math.min(combo, 10));
    playTone(base, 0.11, 'triangle', perfect ? 0.09 : 0.07, base * 1.18);
    if (perfect) {
      playTone(base * 1.5, 0.18, 'sine', 0.08, base * 1.65, 0.03);
    }
  },
  miss(enabled: boolean) {
    if (!enabled) return;
    playTone(180, 0.16, 'sawtooth', 0.05, 95);
  },
  finishWin(enabled: boolean) {
    if (!enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.2, 'triangle', 0.07, undefined, idx * 0.07);
    });
  },
  flipTick(enabled: boolean, i: number) {
    if (!enabled) return;
    playTone(320 + (i % 4) * 55, 0.04, 'square', 0.025);
  },
  flipLose(enabled: boolean) {
    if (!enabled) return;
    playTone(260, 0.2, 'sawtooth', 0.06, 130);
    playTone(180, 0.28, 'sawtooth', 0.05, 85, 0.14);
  },
};
