// Sonido sintetizado: rodar, juntas del carril, silbato y campanilla de puerta.
let ctx = null, salida, rodar, filtro, ruido, activo = false;

function preparar() {
  ctx = new AudioContext();
  salida = ctx.createGain(); salida.gain.value = 0; salida.connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = ctx.createBufferSource(); f.buffer = ruido; f.loop = true;
  filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 120;
  rodar = ctx.createGain(); rodar.gain.value = 0;
  f.connect(filtro).connect(rodar).connect(salida); f.start();
}
export function activar(si) {
  if (si && !ctx) preparar();
  activo = si; if (!ctx) return;
  if (si) ctx.resume();
  salida.gain.setTargetAtTime(si ? 0.55 : 0, ctx.currentTime, 0.05);
}
export function marcha(v) { // v de 0 a 1
  if (!activo) return;
  rodar.gain.setTargetAtTime(v * 0.5, ctx.currentTime, 0.1); filtro.frequency.setTargetAtTime(110 + v * 420, ctx.currentTime, 0.1);
}
export function junta(v) {
  if (!activo) return;
  for (const d of [0, 0.075]) {
    const n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), t = ctx.currentTime + d;
    n.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 260 - d * 900; f.Q.value = 2.5;
    g.gain.setValueAtTime(0.35 + v * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    n.connect(f).connect(g).connect(salida); n.start(t, Math.random()); n.stop(t + 0.1);
  }
}
function nota(tipo, hz, t, dura, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dura + 0.05);
}
export function silbato() { if (activo) for (const [d, l] of [[0, 0.28], [0.32, 0.8]]) for (const h of [523, 622, 784]) nota('triangle', h, ctx.currentTime + d, l, 0.13); }
export function campanilla() { if (activo) { nota('sine', 1175, ctx.currentTime, 0.7, 0.16); nota('sine', 880, ctx.currentTime + 0.16, 0.9, 0.16); } }
