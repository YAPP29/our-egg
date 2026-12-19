// 알 깨기 효과음. 소리 파일 없이 Web Audio로 그 자리에서 만든다.
const KEY = "hatch-sound";
let ctx: AudioContext | undefined;
let out: GainNode | undefined;

export const isSoundOn = () => localStorage.getItem(KEY) !== "off";
export const setSoundOn = (on: boolean) => localStorage.setItem(KEY, on ? "on" : "off");

/** 소리를 낼 수 있으면 오디오와 시작 시각을 준다. 브라우저는 사람이 누른 뒤에만 소리를 허락한다. */
function ready(delay: number) {
  if (!isSoundOn() || typeof AudioContext === "undefined") return null;
  if (!ctx || !out) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return { ctx, out, t0: ctx.currentTime + delay };
}

function tone(from: number, to: number, length: number, gain: number, type: OscillatorType = "sine", delay = 0) {
  const a = ready(delay);
  if (!a) return;
  const osc = a.ctx.createOscillator(), vol = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, a.t0);
  osc.frequency.exponentialRampToValueAtTime(to, a.t0 + length);
  vol.gain.setValueAtTime(gain, a.t0);
  vol.gain.exponentialRampToValueAtTime(0.0001, a.t0 + length);
  osc.connect(vol).connect(a.out);
  osc.start(a.t0);
  osc.stop(a.t0 + length + 0.02);
}

function noise(freq: number, length: number, gain: number, delay = 0) {
  const a = ready(delay);
  if (!a) return;
  const n = Math.ceil(a.ctx.sampleRate * length);
  const buffer = a.ctx.createBuffer(1, n, a.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const source = a.ctx.createBufferSource(), band = a.ctx.createBiquadFilter(), vol = a.ctx.createGain();
  source.buffer = buffer;
  band.type = "bandpass";
  band.frequency.value = freq;
  vol.gain.value = gain;
  source.connect(band).connect(vol).connect(a.out);
  source.start(a.t0);
}

/** 톡. 두드릴수록 높아지고, 세 번째부터 금 가는 소리가 섞인다 */
export function knock(n: number) {
  tone(190 + n * 28, 120, 0.09, 0.5, "triangle");
  noise(2400 + n * 320, 0.035, 0.22);
  if (n >= 3) noise(5200, 0.08, 0.14, 0.03);
}

/** 깨지기 직전의 떨림 */
export function rumble() {
  for (let i = 0; i < 8; i++) {
    tone(150 + i * 22, 110, 0.07, 0.34, "triangle", i * 0.09);
    noise(3000, 0.03, 0.1, i * 0.09);
  }
}

/** 껍질이 벗겨지는 쩍 */
export function crack() {
  noise(1700, 0.18, 0.5);
  noise(4200, 0.1, 0.3, 0.03);
  tone(520, 150, 0.17, 0.4);
}

export const hop = (pitch = 1) => tone(380 * pitch, 640 * pitch, 0.1, 0.16);

export function chime() {
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, f, 0.9, 0.16, "sine", i * 0.085));
}

export function meow(pitch = 1, delay = 0) {
  const a = ready(delay);
  if (!a) return;
  const { t0 } = a, f = 760 * pitch;
  const osc = a.ctx.createOscillator(), band = a.ctx.createBiquadFilter(), vol = a.ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(f * 0.82, t0);
  osc.frequency.linearRampToValueAtTime(f * 1.28, t0 + 0.11);
  osc.frequency.exponentialRampToValueAtTime(f * 0.74, t0 + 0.42);
  band.type = "bandpass";
  band.Q.value = 2.2;
  band.frequency.setValueAtTime(1100, t0);
  band.frequency.linearRampToValueAtTime(2300, t0 + 0.13);
  band.frequency.linearRampToValueAtTime(1300, t0 + 0.42);
  vol.gain.setValueAtTime(0.0001, t0);
  vol.gain.linearRampToValueAtTime(0.3, t0 + 0.05);
  vol.gain.linearRampToValueAtTime(0.2, t0 + 0.22);
  vol.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
  osc.connect(band).connect(vol).connect(a.out);
  osc.start(t0);
  osc.stop(t0 + 0.5);
}
