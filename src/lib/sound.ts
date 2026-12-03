let ctx: AudioContext | null = null;

function tone(freq: number, start: number, duration: number, volume = 0.04) {
  ctx ??= new AudioContext();
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration);
}

export const sounds = {
  flip: () => tone(520, 0, 0.08, 0.025),
  match: () => {
    tone(660, 0, 0.18);
    tone(880, 0.1, 0.25);
  },
  win: () => {
    tone(523, 0, 0.2);
    tone(659, 0.15, 0.2);
    tone(784, 0.3, 0.35);
  },
};
