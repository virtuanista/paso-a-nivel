import { crearTren, LARGO, PASO, N } from './tren.js';
import { dibujarFondo, dibujarFrente, pesos, SUELO } from './paisaje.js';
import { vagon, maquina, enganche } from './vagones.js';
import * as audio from './sonido.js';

const $ = (q) => document.querySelector(q);
const lienzo = $('#escena'), c = lienzo.getContext('2d', { alpha: false });
const rotulos = [...document.querySelectorAll('.rotulo')], botones = [...document.querySelectorAll('[data-ir]')];
const CLAVES = ['', 'cama', 'restaurante', 'mirador', 'furgon'], LUGARES = ['Costa', 'Trigal', 'Montaña'];
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const tren = crearTren();
const abre = new Float64Array(N), luz = new Float64Array(N);
let ancho, alto, dpr, S, base, t = 0, giro = 0, humo = [], proximaBocanada = 0, mostrado = -2, juntas = 0, balanceo = 0;

function medir() {
  ancho = innerWidth; alto = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr);
  const pie = $('footer').offsetHeight;
  S = Math.min((ancho - 14) / LARGO, Math.max((alto * 0.345) / 300, 0.3));
  if (alto < 560) S = Math.min(S, (alto * 0.36) / 300);
  base = alto - pie - Math.min(alto * 0.105, 96);
  tren.cambiarVuelta(PASO * N + Math.max(300, ancho / S / 2 - PASO + LARGO / 2 + 170));
}

// ——— Viajes ———
function viajar(n) {
  if (calma.matches) { tren.colocar(n); return; }
  if (tren.parado !== n) audio.silbato();
  tren.irA(n);
}
botones.forEach((b) => b.addEventListener('click', () => viajar(+b.dataset.ir)));
$('#marca').addEventListener('click', () => viajar(0));
$('#salida').addEventListener('click', () => { if (calma.matches) return tren.colocar(1); audio.silbato(); tren.avanzar(); });
addEventListener('hashchange', () => { const n = CLAVES.indexOf(location.hash.slice(1)); if (n >= 0 && n !== tren.parado) viajar(n); });

// ——— Rueda, dedo y flechas ———
addEventListener('wheel', (e) => {
  if (e.ctrlKey) return;
  e.preventDefault();
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  tren.rueda(Math.max(-240, Math.min(240, d * (e.deltaMode ? 34 : 1))));
}, { passive: false });

let gesto = null;
lienzo.addEventListener('pointerdown', (e) => {
  if (gesto || e.button) return;
  gesto = { id: e.pointerId, x: e.clientX, s: tren.s, movido: false };
  lienzo.setPointerCapture(e.pointerId); lienzo.classList.add('agarrado');
});
lienzo.addEventListener('pointermove', (e) => {
  if (!gesto || e.pointerId !== gesto.id) return;
  const d = e.clientX - gesto.x;
  if (!gesto.movido && Math.abs(d) < 5) return;
  if (!gesto.movido) { gesto.movido = true; gesto.s = tren.s; gesto.x = e.clientX; tren.tocar(); tren.empuje = 0; }
  tren.arrastre = gesto.s + (e.clientX - gesto.x) / S;
});
const soltar = (e) => {
  if (!gesto || e.pointerId !== gesto.id) return;
  if (!gesto.movido && e.type === 'pointerup') { // un toque sobre un vagón lo trae al centro
    const x = (e.clientX - ancho / 2) / S, y = (e.clientY - base) / S;
    if (y < 0 && y > -330) for (let i = 0; i < N; i++) if (Math.abs(tren.x(i) - x) < LARGO / 2) viajar(i);
  }
  if (gesto.movido) tren.soltar();
  gesto = null; lienzo.classList.remove('agarrado');
};
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);

const teclas = new Set(), SENTIDO = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
const traccion = () => { tren.traccion = Math.sign([...teclas].reduce((a, k) => a + SENTIDO[k], 0)); };
addEventListener('keydown', (e) => {
  if (!SENTIDO[e.key] || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); if (!e.repeat) { tren.tocar(); teclas.add(e.key); traccion(); }
});
addEventListener('keyup', (e) => {
  if (!teclas.delete(e.key)) return;
  traccion();
  if (!teclas.size && Math.abs(tren.v) < 200) tren.rueda(SENTIDO[e.key] * 60); // un toque corto también llega al vagón siguiente
});
addEventListener('blur', () => { teclas.clear(); traccion(); });

// ——— Sonido ———
const botonSonido = $('#sonido');
const guardado = { leer: () => { try { return localStorage.getItem('paso-a-nivel:sonido'); } catch { return null; } }, poner: (v) => { try { localStorage.setItem('paso-a-nivel:sonido', v); } catch { /* sin almacenamiento, no se recuerda */ } } };
const ponerSonido = (si) => { botonSonido.setAttribute('aria-pressed', si); audio.activar(si); };
botonSonido.addEventListener('click', () => { const si = botonSonido.getAttribute('aria-pressed') !== 'true'; ponerSonido(si); guardado.poner(si ? 'si' : 'no'); if (si) audio.silbato(); });
if (guardado.leer() === 'si') { // el navegador exige un gesto antes de sonar
  botonSonido.setAttribute('aria-pressed', true);
  const primero = (e) => { removeEventListener('pointerup', primero, true); removeEventListener('keydown', primero, true); if (!botonSonido.contains(e.target)) audio.activar(true); };
  addEventListener('pointerup', primero, true); addEventListener('keydown', primero, true);
}

// ——— Rótulos y línea de paradas ———
function mostrar(n) {
  if (n === mostrado) return;
  document.body.style.setProperty('--sentido', n < 0 ? Math.sign(tren.v) || 1 : -(Math.sign(tren.v) || 1));
  mostrado = n;
  rotulos.forEach((r, i) => r.classList.toggle('visible', i === n));
  if (n < 0) return;
  document.body.classList.toggle('en-portada', n === 0);
  botones.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  history.replaceState(null, '', n ? '#' + CLAVES[n] : location.pathname + location.search);
  if (n) audio.campanilla();
}
const testigo = $('#testigo'), via = $('.via'), txtV = $('#velocidad'), txtL = $('#lugar');
let vAnt = -1, lAnt = '';
function tablero() {
  const q = ((tren.s % tren.vuelta) + tren.vuelta) % tren.vuelta, fin = 4 * PASO;
  const p = q <= fin ? q / fin : 1 - (q - fin) / (tren.vuelta - fin); // tras el furgón, el testigo vuelve a la máquina
  testigo.style.transform = `translateX(${p * via.clientWidth}px)`;
  const v = Math.round(Math.abs(tren.v) / 26); if (v !== vAnt) txtV.textContent = vAnt = v;
  const w = pesos(tren.s, tren.vuelta), l = LUGARES[w.indexOf(Math.max(...w))]; if (l !== lAnt) txtL.textContent = lAnt = l;
}

// ——— Bucle ———
function avanzar(dt) {
  const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
  for (let i = 0; i < n; i++) tren.paso(h);
  t += dt;
  giro += tren.v * (1 + SUELO) * dt;
  balanceo += ((calma.matches ? 0 : tren.cabeceo[0] * 5 + Math.sin(t * 1.4) * 0.02) - balanceo) * Math.min(1, dt * 8);
  for (let i = 0; i < N; i++) {
    const si = tren.parado === i;
    luz[i] = Math.max(0, Math.min(1, luz[i] + (si ? dt / 0.35 : -dt / 0.4)));
    abre[i] = Math.max(0, Math.min(1, abre[i] + (si ? (luz[i] > 0.6 ? dt / 0.75 : 0) : -dt / 0.32)));
  }
  const marcha = Math.min(1, Math.abs(tren.v) / 1500), j = Math.floor(giro / 420);
  audio.marcha(marcha); if (j !== juntas) { juntas = j; if (marcha > 0.02) audio.junta(marcha); }

  // Humo: nace en la chimenea y se queda atrás
  if (!calma.matches) {
    proximaBocanada -= dt * (0.9 + marcha * 6);
    if (proximaBocanada <= 0 && Math.abs(tren.x(0)) < ancho / S / 2 + 300) { proximaBocanada = 0.62; humo.push({ x: tren.x(0) + 224, y: -284, r: 11, e: 0, k: Math.random() }); }
    for (const p of humo) { p.e += dt; p.x -= (tren.v * SUELO + 16) * dt; p.y -= (46 - p.e * 9) * dt; p.r += 13 * dt; }
    humo = humo.filter((p) => p.e < 2.6);
  } else humo.length = 0;
}

function pintar() {
  const mitad = ancho / S / 2 + 2;
  c.setTransform(dpr * S, 0, 0, dpr * S, (ancho / 2) * dpr, base * dpr);
  const m = { s: tren.s, v: tren.v, vuelta: tren.vuelta, mitad, arriba: -base / S - 2, abajo: (alto - base) / S, t: calma.matches ? 1 : t, calma: calma.matches };
  dibujarFondo(c, m);
  for (const p of humo) { c.fillStyle = `rgba(255,250,238,${Math.min(0.92, (2.6 - p.e) * 0.75)})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.arc(p.x - p.r * 0.8, p.y + 5, p.r * (0.55 + p.k * 0.2), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(16,36,74,.2)'; for (let i = 0; i < N; i++) c.fillRect(tren.x(i) - 300, -6, 600, 12);
  for (let i = 1; i < N; i++) enganche(c, tren.x(i) + LARGO / 2, tren.x(i - 1) - LARGO / 2, i === 1);
  const fuerza = calma.matches ? 0 : Math.min(1, Math.abs(tren.v) / 1500);
  for (let i = 0; i < N; i++) {
    const x = tren.x(i); if (Math.abs(x) > mitad + LARGO / 2 + 170) continue;
    const g = giro / 33 + i * 1.9, suave = abre[i] * abre[i] * (3 - 2 * abre[i]);
    const o = { t: m.t, giro, luz: luz[i], abre: suave, cab: calma.matches ? 0 : tren.cabeceo[i] + Math.sin(g * 0.7) * 0.003 * fuerza, bote: (Math.sin(g) + Math.sin(g * 2.3) * 0.6) * 2.6 * fuerza, balanceo };
    c.save(); c.translate(x, 0); if (i) vagon(c, i, o); else maquina(c, o); c.restore();
  }
  dibujarFrente(c, m);
}

let antes = 0, entrando = false; // al llegar, el título espera ya puesto mientras entra la máquina
function cuadro(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000 || 0); antes = ahora;
  avanzar(dt); entrando = entrando && tren.parado < 0 && tren.destino === 0; mostrar(entrando ? 0 : tren.parado); tablero(); pintar();
  requestAnimationFrame(cuadro);
}

addEventListener('resize', () => { const n = tren.parado; medir(); if (n >= 0) tren.colocar(n); });
medir();
const inicio = Math.max(0, CLAVES.indexOf(location.hash.slice(1)));
tren.colocar(inicio);
if (inicio === 0 && !calma.matches) { tren.s = -Math.min(760, tren.vuelta - 4 * PASO - 60); tren.v = 420; tren.destino = 0; tren.rapido = true; entrando = true; } // entra en escena y frena
document.body.classList.toggle('en-portada', inicio === 0);
document.fonts?.load('800 30px Barlow');
requestAnimationFrame(cuadro);

window.pasoANivel = { tren, abre }; // para curiosear desde la consola
