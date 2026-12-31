// Paisaje por capas. Cada capa se mueve a su velocidad y se transforma de costa a trigal y a nieve.
import { PASO } from './tren.js';

export const SUELO = 0.6; // lo que corre el suelo por cada unidad que avanza el tren en pantalla
const azar = (n, k = 0) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const terna = (...c) => c.map(hex);

// Colores de cada capa en [costa, trigal, montaña]
const C = {
  cieloAlto: terna('#f9bd92', '#fbc58b', '#f3c3ae'),
  cieloBajo: terna('#fee6c8', '#fee7bd', '#fdeadd'),
  sol: terna('#fff1d4', '#ffedbd', '#fff4e6'),
  lejos: terna('#a9cfc4', '#e9bd84', '#b9c9d8'),
  medio: terna('#e5c48b', '#d9a35b', '#8fadc0'),
  cerca: terna('#efd6a4', '#c98b41', '#e9f0f2'),
  balasto: terna('#b9946a', '#a97844', '#a3aeb9'),
  frente: terna('#e9c78c', '#d39a48', '#f6f8f6'),
  mata: terna('#6f9c7c', '#f0bf62', '#b8cbd6'),
};

export function pesos(s, vuelta) {
  const q = ((s % vuelta) + vuelta) % vuelta;
  const aTrigo = suave(1.28 * PASO, 1.78 * PASO, q), aNieve = suave(2.3 * PASO, 2.8 * PASO, q);
  const aCosta = suave(4.4 * PASO, vuelta - 0.1 * PASO, q);
  return [1 - aTrigo + aCosta, aTrigo * (1 - aNieve), aNieve * (1 - aCosta)];
}
const mezcla = (c, w) => `rgb(${[0, 1, 2].map((j) => Math.round(c[0][j] * w[0] + c[1][j] * w[1] + c[2][j] * w[2])).join()})`;

export function dibujarFondo(c, m) {
  const { s, vuelta, mitad, arriba, t } = m;
  const w0 = pesos(s, vuelta);
  const W = (x) => pesos(s + x * 0.8, vuelta);
  const banda = (col) => {
    const g = c.createLinearGradient(-mitad, 0, mitad, 0);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, mezcla(col, W(-mitad + (i / 4) * mitad)));
    return g;
  };
  const celdas = (paso, f, margen, fn) => {
    const o = s * f;
    for (let n = Math.floor((o - mitad - margen) / paso); n <= (o + mitad + margen) / paso; n++) fn(n * paso - o + azar(n, 9) * paso * 0.45, n);
  };
  const terreno = (col, f, alto) => {
    c.fillStyle = banda(col); c.beginPath(); c.moveTo(-mitad - 10, 10);
    for (let x = -mitad - 10; x <= mitad + 20; x += 14) c.lineTo(x, -alto(x + s * f, W(x)));
    c.lineTo(mitad + 20, 10); c.fill();
  };

  // Cielo, sol y nubes planas
  const g = c.createLinearGradient(0, arriba, 0, -330);
  g.addColorStop(0, mezcla(C.cieloAlto, w0)); g.addColorStop(1, mezcla(C.cieloBajo, w0));
  c.fillStyle = g; c.fillRect(-mitad, arriba, mitad * 2, -arriba + 10);
  const solX = mitad * 0.52, solY = Math.max(-560, arriba * 0.7);
  c.fillStyle = mezcla(C.sol, w0); c.beginPath(); c.arc(solX, solY, 74, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,246,228,.62)';
  celdas(430, 0.025, 200, (x, n) => {
    const y = -470 - azar(n, 1) * 210, a = 90 + azar(n, 2) * 100;
    c.beginPath(); c.roundRect(x, y, a, 15, 8); c.roundRect(x + a * 0.25, y - 13, a * 0.6, 17, 8); c.roundRect(x - 26, y + 12, a * 0.8, 11, 6); c.fill();
  });

  // Horizonte: cabos, lomas y picos nevados
  terreno(C.lejos, 0.06, (u, w) => w[0] * (362 + 14 * Math.sin(u / 90)) + w[1] * (415 + 20 * Math.sin(u / 110) + 9 * Math.sin(u / 47)) + w[2] * 380);
  celdas(185, 0.06, 260, (x, n) => {
    const h = W(x)[2]; if (h < 0.04) return;
    const alto = (175 + azar(n, 3) * 125) * h, medio = 150 + azar(n, 4) * 50, b = -340, p = b - alto, k = 0.36;
    const tri = (color, x1, y1, x2, y2, x3, y3) => { c.fillStyle = color; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.fill(); };
    tri('#c3d0dc', x - medio, b, x, p, x + medio, b);
    tri('#a3b7c9', x, p, x + medio, b, x + medio * 0.12, b);
    c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(x, p); c.lineTo(x - medio * k, p + alto * k); c.lineTo(x - medio * 0.15, p + alto * 0.27);
    c.lineTo(x - medio * 0.02, p + alto * 0.42); c.lineTo(x + medio * 0.14, p + alto * 0.28); c.lineTo(x + medio * k, p + alto * k); c.fill();
  });

  // Mar con espuma y veleros
  if (w0[0] > 0.001 || W(mitad)[0] > 0.001 || W(-mitad)[0] > 0.001) {
    c.fillStyle = '#6fc1b2'; c.fillRect(-mitad, -358, mitad * 2, 360);
    c.fillStyle = '#93d5c6'; c.fillRect(-mitad, -358, mitad * 2, 7);
    c.fillStyle = '#d6f0e2';
    for (let k = 0; k < 4; k++) celdas(120, 0.09 + k * 0.03, 60, (x, n) => { c.beginPath(); c.roundRect(x + Math.sin(t * 0.7 + n) * 5, -338 + k * 24, 26 + azar(n, k) * 38, 3, 2); c.fill(); });
    celdas(330, 0.1, 60, (x, n) => {
      if (W(x)[0] < 0.5) return;
      const y = -340 + Math.sin(t * 1.1 + n) * 1.8, k = 0.8 + azar(n, 5) * 0.5;
      c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(t * 0.9 + n) * 0.03);
      c.fillStyle = '#c92c22'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.lineTo(16, 10); c.lineTo(-17, 10); c.fill();
      c.fillStyle = '#fff3de'; c.beginPath(); c.moveTo(2, -4); c.lineTo(2, -58); c.lineTo(26, -4); c.fill();
      c.fillStyle = '#f0b02c'; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-2, -48); c.lineTo(-19, -4); c.fill(); c.restore();
    });
  }

  // Colinas medias, con faro, molinos y pinar
  const altoMedio = (u, w) => w[0] * (225 + 12 * Math.sin(u / 80)) + w[1] * (362 + 20 * Math.sin(u / 130) + 7 * Math.sin(u / 51)) + w[2] * (398 + 26 * Math.sin(u / 95) + 9 * Math.sin(u / 37));
  terreno(C.medio, 0.16, altoMedio);
  celdas(64, 0.16, 90, (x, n) => {
    const w = W(x), y = -altoMedio(x + s * 0.16, w) + 6, r = azar(n, 6);
    if (w[2] > 0.55) pino(c, x, y, 34 + r * 40, r > 0.5 ? '#4f7f8a' : '#3f6b7c');
    else if (w[1] > 0.7) {
      if (n % 7 === 0) molino(c, x, y, t + n);
      else if (r > 0.55) { c.fillStyle = '#7f8a4a'; c.beginPath(); c.ellipse(x, y - 19, 7, 25, 0, 0, 7); c.fill(); }
      else if (r < 0.25) { c.fillStyle = '#efc26c'; c.beginPath(); c.arc(x, y, 14, Math.PI, 0); c.fill(); }
    } else if (w[0] > 0.8 && ((n % 13) + 13) % 13 === 4) faro(c, x);
  });

  // Primer término: dunas, surcos o ladera nevada
  const altoCerca = (u, w) => w[0] * (120 + 18 * Math.sin(u / 100)) + w[1] * (190 + 16 * Math.sin(u / 140)) + w[2] * (210 + 30 * Math.sin(u / 120));
  terreno(C.cerca, 0.34, altoCerca);
  celdas(88, 0.34, 120, (x, n) => {
    const w = W(x), y = -altoCerca(x + s * 0.34, w) + 8, r = azar(n, 7);
    if (w[2] > 0.6) pino(c, x, y, 74 + r * 66, '#2f5f70', true);
    else if (w[0] > 0.7 && n % 3 === 0) casa(c, x, y, r);
    else if (w[1] > 0.6 && n % 4 === 0) { c.fillStyle = '#e6b155'; c.beginPath(); c.arc(x, y - 22, 25, 0, 7); c.fill(); c.strokeStyle = '#b97b33'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 22, 14, 0.4, 5.6); c.stroke(); }
  });

  // Postes del telégrafo: van pegados a la vía y delatan la velocidad
  c.strokeStyle = '#10244a';
  const poste = 520, o = s * SUELO;
  for (let n = Math.floor((o - mitad) / poste) - 1; n <= (o + mitad) / poste + 1; n++) {
    const x = n * poste - o;
    c.lineWidth = 8; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -334); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(x - 26, -320); c.lineTo(x + 26, -320); c.stroke();
    c.lineWidth = 1.6; c.beginPath();
    for (const d of [-22, 22]) { c.moveTo(x + d, -324); c.quadraticCurveTo(x + d + poste / 2, -290, x + d + poste, -324); }
    c.stroke();
  }

  // Aves marinas
  if (w0[0] > 0.3 && !m.calma) {
    c.strokeStyle = `rgba(16,36,74,${w0[0] * 0.8})`; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const x = mitad * 0.25 + i * 62 + Math.sin(t * 0.3 + i) * 30, y = -455 - (i % 3) * 27, a = Math.sin(t * 4 + i * 2) * 5;
      c.beginPath(); c.moveTo(x - 12, y - a); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 12, y - a); c.stroke();
    }
  }

  // Vía
  c.fillStyle = banda(C.balasto); c.fillRect(-mitad, -9, mitad * 2, 60);
  c.fillStyle = '#6d4a33';
  for (let x = -mitad - 40 - ((((o - mitad) % 40) + 40) % 40); x < mitad + 40; x += 40) c.fillRect(x, 5, 22, 9);
  c.fillStyle = '#10244a'; c.fillRect(-mitad, 0, mitad * 2, 5);
}

export function dibujarFrente(c, m) {
  const { s, vuelta, mitad, abajo, t } = m;
  const W = (x) => pesos(s + x * 0.8, vuelta);
  const g = c.createLinearGradient(-mitad, 0, mitad, 0), g2 = c.createLinearGradient(-mitad, 0, mitad, 0);
  for (let i = 0; i <= 8; i++) { const w = W(-mitad + (i / 4) * mitad); g.addColorStop(i / 8, mezcla(C.frente, w)); g2.addColorStop(i / 8, mezcla(C.mata, w)); }

  pasoANivel(c, m);

  c.fillStyle = g; c.beginPath(); c.moveTo(-mitad - 5, abajo + 5);
  for (let x = -mitad - 5; x <= mitad + 20; x += 16) c.lineTo(x, 40 + 7 * Math.sin((x + s) / 70) + 4 * Math.sin((x + s) / 29));
  c.lineTo(mitad + 20, abajo + 5); c.fill();

  // Matas, espigas o montoncitos de nieve, según por dónde vayamos
  const viento = m.calma ? 0 : Math.sin(t * 1.7) * 2.5 - m.v * 0.006;
  c.strokeStyle = g2; c.fillStyle = g2; c.lineCap = 'round';
  for (let fila = 0; fila < 3; fila++) {
    const f = 0.85 + fila * 0.2, paso = 19, oo = s * f, y0 = 62 + fila * 40;
    if (y0 - 20 > abajo) break;
    c.lineWidth = 3; c.beginPath();
    const espigas = [];
    for (let n = Math.floor((oo - mitad) / paso) - 1; n <= (oo + mitad) / paso + 1; n++) {
      const x = n * paso - oo + azar(n, fila) * 14, w = W(x), r = azar(n, fila + 20), y = y0 + r * 16;
      if (w[1] > r * 0.9 + 0.08) { const h = 32 + r * 20; c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.6, x + viento * 2, y - h); espigas.push(x + viento * 2, y - h); }
      else if (w[0] > 0.5 && r > 0.72) for (const d of [-9, 0, 9]) { c.moveTo(x, y); c.quadraticCurveTo(x + d * 0.3, y - 12, x + d + viento, y - 22 + Math.abs(d) * 0.6); }
      else if (w[2] > 0.5 && r > 0.8) { c.moveTo(x - 20, y); c.quadraticCurveTo(x, y - 12, x + 20, y); }
    }
    c.stroke();
    c.beginPath(); for (let i = 0; i < espigas.length; i += 2) { c.moveTo(espigas[i] + 4, espigas[i + 1]); c.ellipse(espigas[i], espigas[i + 1], 4, 10, viento * 0.03, 0, 7); } c.fill();
  }

  // Copos: los arrastra la marcha
  const nieve = pesos(s, vuelta)[2];
  if (nieve > 0.05 && !m.calma) {
    c.fillStyle = `rgba(255,255,255,${nieve * 0.95})`; c.beginPath();
    const alto = 700, ancho = mitad * 2 + 80;
    for (let i = 0; i < 70; i++) {
      const p = 0.4 + azar(i, 3) * 0.8, r = 1.6 + p * 2.4;
      const x = (((azar(i, 1) * ancho - s * p * 0.7 + Math.sin(t + i) * 14) % ancho) + ancho) % ancho - mitad - 40;
      const y = ((azar(i, 2) * alto + t * 34 * p) % alto) - 610;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, 7);
    }
    c.fill();
  }
}

function pasoANivel(c, m) { // señal y barrera que dan nombre a la compañía, junto a la máquina
  const q = m.s - Math.round(m.s / m.vuelta) * m.vuelta, x0 = m.mitad < 345 ? 400 : 352, x = x0 - q * ((x0 + 340) / PASO); // en la parada siguiente cae justo entre dos vagones
  if (Math.abs(x) > m.mitad + 330) return;
  c.save(); c.translate(x, 44);
  c.fillStyle = '#8b8f98'; c.beginPath(); c.moveTo(-60, 14); c.lineTo(-38, -44); c.lineTo(120, -44); c.lineTo(168, 14); c.fill();
  c.fillStyle = '#10244a'; c.fillRect(-5, -196, 10, 200);
  for (const a of [0.5, -0.5]) {
    c.save(); c.translate(0, -186); c.rotate(a); c.fillStyle = '#c92c22'; c.beginPath(); c.roundRect(-56, -10, 112, 20, 3); c.fill();
    c.fillStyle = '#fff3de'; c.beginPath(); c.roundRect(-38, -6, 76, 12, 2); c.fill(); c.restore();
  }
  const luz = !m.calma && Math.sin(m.t * 5) > 0;
  c.fillStyle = '#10244a'; c.beginPath(); c.roundRect(-29, -142, 58, 27, 13); c.fill();
  for (const d of [-1, 1]) { c.fillStyle = (d > 0) === luz ? '#ff5a45' : '#6b2430'; c.beginPath(); c.arc(d * 14, -128.5, 9, 0, 7); c.fill(); }
  c.fillStyle = '#f0b02c'; c.beginPath(); c.roundRect(14, -62, 26, 66, 4); c.fill();
  c.save(); c.translate(27, -52); c.rotate(-0.03);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff3de' : '#c92c22'; c.fillRect(i * 26, -5, 26, 10); }
  c.restore(); c.restore();
}

function pino(c, x, y, h, color, nevado) {
  c.fillStyle = color;
  for (let i = 0; i < 3; i++) { const b = y - h * 0.24 * i, a = h * (0.3 - i * 0.065); c.beginPath(); c.moveTo(x - a, b); c.lineTo(x, b - h * 0.5); c.lineTo(x + a, b); c.fill(); }
  if (nevado) { const p = y - h * 0.98; c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(x, p); c.lineTo(x - h * 0.085, p + h * 0.23); c.lineTo(x, p + h * 0.17); c.lineTo(x + h * 0.085, p + h * 0.23); c.fill(); }
}
function molino(c, x, y, t) {
  c.fillStyle = '#fff3de'; c.beginPath(); c.moveTo(x - 15, y + 4); c.lineTo(x - 10, y - 46); c.lineTo(x + 10, y - 46); c.lineTo(x + 15, y + 4); c.fill();
  c.fillStyle = '#1e4da1'; c.beginPath(); c.moveTo(x - 13, y - 45); c.lineTo(x, y - 62); c.lineTo(x + 13, y - 45); c.fill();
  c.save(); c.translate(x, y - 46); c.rotate(t * 0.35);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#c92c22'; c.fillRect(-1.5, 0, 3, 36); c.fillRect(0, 10, 9, 26); }
  c.restore();
}
function faro(c, x) {
  const y = -330;
  c.fillStyle = '#c79a62'; c.beginPath(); c.ellipse(x, y + 20, 84, 27, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#fff3de'; c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x - 11, y - 92); c.lineTo(x + 11, y - 92); c.lineTo(x + 17, y); c.fill();
  c.fillStyle = '#c92c22'; c.fillRect(x - 15.5, y - 30, 31, 16); c.fillRect(x - 13, y - 66, 26, 16);
  c.fillStyle = '#10244a'; c.fillRect(x - 15, y - 97, 30, 6); c.fillStyle = '#f0b02c'; c.fillRect(x - 8, y - 113, 16, 16);
  c.fillStyle = '#c92c22'; c.beginPath(); c.moveTo(x - 13, y - 113); c.lineTo(x, y - 126); c.lineTo(x + 13, y - 113); c.fill();
}
function casa(c, x, y, r) {
  c.fillStyle = '#fff8ea'; c.fillRect(x - 32, y - 44, 64, 52);
  c.fillStyle = r > 0.5 ? '#c92c22' : '#1e4da1'; c.beginPath(); c.moveTo(x - 40, y - 42); c.lineTo(x, y - 74); c.lineTo(x + 40, y - 42); c.fill();
  c.fillStyle = '#10244a'; c.fillRect(x - 8, y - 22, 16, 30); c.fillRect(x + 14, y - 32, 10, 12);
}
