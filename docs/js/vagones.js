// Dibujo de la máquina, los vagones, sus interiores y los pasajeros. Origen: centro del vagón, y = 0 en el carril.
const TINTA = '#10244a', COBALTO = '#1e4da1', MOSTAZA = '#e9a820', ROJO = '#d8352a', CREMA = '#fff3de';
const PIEL = ['#f2c09a', '#c98a5e', '#8a5a3c', '#e8ad84'];
const mix = (a, b, t) => a + (b - a) * t;

const caja = (c, color, x, y, w, h, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disco = (c, color, x, y, r) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const linea = (c, color, g, ...p) => { c.strokeStyle = color; c.lineWidth = g; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const poli = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };

function rueda(c, x, r, giro, radios = 6) {
  c.save(); c.translate(x, -r); c.rotate(giro / r);
  disco(c, TINTA, 0, 0, r); disco(c, ROJO, 0, 0, r - 4); disco(c, '#8f1d18', 0, 0, r - 9);
  for (let i = 0; i < radios; i++) { const a = (i / radios) * Math.PI * 2; linea(c, ROJO, 5, 0, 0, Math.cos(a) * (r - 7), Math.sin(a) * (r - 7)); }
  disco(c, CREMA, 0, 0, 5); c.restore();
}

// Pasajero de perfil tres cuartos. y: asiento si va sentado, suelo si va de pie.
function persona(c, x, y, o, t) {
  const d = o.mira || 1, piel = PIEL[o.piel || 0], pelo = o.pelo || '#3b2a22', ropa = o.ropa;
  const pant = o.pantalon || TINTA;
  if (o.pie) { caja(c, pant, x - 12, y - 48, 11, 46, 2); caja(c, pant, x + 1, y - 48, 11, 46, 2); caja(c, '#2a1c18', x - 12 + d * 2, y - 6, 14, 6, 3); caja(c, '#2a1c18', x + d * 2, y - 6, 14, 6, 3); y -= 44; }
  else if (!o.busto) { linea(c, pant, 13, x, y - 6, x + d * 24, y - 6, x + d * 25, y + 20); caja(c, '#2a1c18', x + d * 25 - 6 + d * 3, y + 20, 14, 6, 3); }
  y += Math.sin(t * 1.7 + x) * 0.9;
  if (o.cabello === 'largo') caja(c, pelo, x - 14 - d * 3, y - 70, 24, 38, 10);
  poli(c, ropa, x - 17, y, x - 14, y - 38, x - 7, y - 45, x + 7, y - 45, x + 14, y - 38, x + 17, y);
  caja(c, piel, x - 4, y - 51, 8, 10, 3);
  const cx = x + d * 2, cy = y - 61;
  disco(c, piel, cx, cy, 13); disco(c, piel, cx + d * 12, cy + 2, 3.2);
  disco(c, TINTA, cx + d * 6, cy - 1, 1.7);
  c.fillStyle = 'rgba(216,53,42,.32)'; c.beginPath(); c.arc(cx + d * 4, cy + 5, 3, 0, 7); c.fill();
  if (o.cabello !== 'calvo') { c.fillStyle = pelo; c.beginPath(); c.arc(cx - d * 1.5, cy - 2, 14, d > 0 ? 2.2 : Math.PI * 1.88, d > 0 ? Math.PI * 1.88 : Math.PI * 2 + 0.94); c.fill(); }
  if (o.cabello === 'moño') disco(c, pelo, cx - d * 9, cy - 15, 7);
  if (o.barba) { c.fillStyle = pelo; c.beginPath(); c.arc(cx + d * 2, cy + 4, 10, 0, Math.PI); c.fill(); }
  if (o.gorra) { caja(c, o.gorra, cx - 14, cy - 17, 28, 12, 5); caja(c, TINTA, cx - 14 + (d > 0 ? 6 : -8), cy - 8, 30, 4, 2); disco(c, MOSTAZA, cx + d * 5, cy - 12, 2.6); }
  if (o.mano) {
    let [mx, my] = o.mano; if (o.saluda) mx += Math.sin(t * 5) * 6;
    const hx = x - d * 4, hy = y - 34;
    linea(c, 'rgba(16,36,74,.22)', 11, hx, hy + 1, (hx + x + mx) / 2 + d * 2, Math.max(hy, y + my) + 5, x + mx, y + my);
    linea(c, ropa, 9, hx, hy, (hx + x + mx) / 2 + d * 2, Math.max(hy, y + my) + 4, x + mx, y + my); disco(c, piel, x + mx, y + my, 5);
  }
}

const lampara = (c, x, t, l = 26) => {
  c.save(); c.translate(x, -240); c.rotate(t); linea(c, TINTA, 2, 0, 0, 0, l); poli(c, ROJO, -16, l + 14, -7, l, 7, l, 16, l + 14); disco(c, '#fff0a8', 0, l + 15, 6);
  c.fillStyle = 'rgba(255,236,160,.28)'; c.beginPath(); c.moveTo(-14, l + 14); c.lineTo(14, l + 14); c.lineTo(48, 172); c.lineTo(-48, 172); c.fill(); c.restore();
};

const interiores = [null,
  // Coche cama
  (c, t, b) => {
    caja(c, '#35558f', -305, -245, 610, 190); for (let x = -300; x < 200; x += 26) caja(c, '#3d60a0', x, -245, 12, 190);
    const litera = (x, y, w) => { caja(c, '#8a5533', x, y, w, 9, 2); caja(c, CREMA, x + 3, y - 12, w - 6, 13, 5); };
    const dormido = (x, y, w, manta, piel, pelo, gorro) => {
      caja(c, '#fff', x + 5, y - 25, 34, 15, 7); disco(c, PIEL[piel], x + 27, y - 30, 12);
      c.fillStyle = pelo; c.beginPath(); c.arc(x + 25, y - 32, 13, 2.4, 5.4); c.fill();
      if (gorro) { poli(c, gorro, x + 13, y - 34, x + 31, y - 43, x + 2, y - 50); disco(c, CREMA, x + 2, y - 50, 4); }
      linea(c, TINTA, 1.8, x + 29, y - 30, x + 34, y - 29);
      const r = Math.sin(t * 1.5 + x) * 2; c.fillStyle = manta; c.beginPath(); c.moveTo(x + 38, y - 8); c.quadraticCurveTo(x + 44, y - 36 - r, x + 72, y - 32 - r); c.quadraticCurveTo(x + w - 22, y - 28, x + w - 6, y - 25); c.lineTo(x + w - 4, y - 3); c.lineTo(x + 38, y - 3); c.fill();
      caja(c, CREMA, x + 40, y - 14, w - 46, 4, 2);
    };
    litera(-294, -165, 144); dormido(-294, -165, 144, ROJO, 1, '#2d1c16', MOSTAZA);
    litera(-294, -88, 144); dormido(-294, -88, 144, '#6fc1b2', 0, '#b8642d');
    const sube = (t * 9) % 26; c.fillStyle = `rgba(255,243,222,${1 - sube / 26})`; c.font = '800 20px Barlow'; c.fillText('Z', -216 + sube * 0.4, -200 - sube * 0.6); c.font = '800 14px Barlow'; c.fillText('z', -230, -196 - sube * 0.3);
    linea(c, MOSTAZA, 4, -150, -240, -150, -74); for (let y = -225; y < -80; y += 24) linea(c, MOSTAZA, 4, -150, y, -138, y);
    // Lectora con lámpara y gato
    litera(-136, -88, 142); lampara(c, -70, b, 16);
    caja(c, '#fff', -134, -126, 20, 34, 8); persona(c, -98, -96, { ropa: '#f2d9c0', cabello: 'moño', pelo: '#7a3d22', piel: 3, busto: 1, mano: [24, -24] }, t);
    poli(c, ROJO, -80, -132, -62, -128, -62, -108, -80, -112); poli(c, '#fff', -62, -128, -46, -133, -46, -112, -62, -108);
    c.fillStyle = MOSTAZA; c.beginPath(); c.moveTo(-122, -92); c.quadraticCurveTo(-90, -116, -40, -106); c.lineTo(3, -103); c.lineTo(3, -90); c.lineTo(-122, -90); c.fill();
    c.fillStyle = '#4a3a3a'; c.beginPath(); c.ellipse(-22, -110, 18, 9, 0, 0, 7); c.fill(); disco(c, '#4a3a3a', -36, -115, 7); poli(c, '#4a3a3a', -42, -118, -41, -127, -36, -121); poli(c, '#4a3a3a', -36, -121, -31, -127, -30, -118); linea(c, '#4a3a3a', 4, -5, -108, 2, -116 + Math.sin(t * 2) * 4);
    // Viajero en pijama, con vela
    caja(c, '#8a5533', 118, -118, 42, 48, 3); linea(c, CREMA, 2, 124, -96, 154, -96); caja(c, CREMA, 128, -132, 18, 14, 3); disco(c, ROJO, 137, -138, 6);
    persona(c, 68, -70, { pie: 1, ropa: '#9fd6cb', pantalon: '#9fd6cb', cabello: 'corto', pelo: '#d9d2c8', barba: 1, piel: 0, mano: [30, -36] }, t);
    caja(c, CREMA, 95, -166, 7, 16, 2); c.fillStyle = '#ffd75e'; c.beginPath(); c.ellipse(98.5, -174, 4, 8 + Math.sin(t * 11), 0, 0, 7); c.fill();
  },
  // Restaurante
  (c, t, b) => {
    caja(c, '#f6d8a4', -305, -245, 610, 190); caja(c, '#a8432f', -305, -128, 610, 75); for (let x = -300; x < 200; x += 34) caja(c, '#8f3626', x, -120, 3, 60);
    for (const [x, col] of [[-222, '#6fc1b2'], [-66, '#e58b5a'], [90, '#6fc1b2']]) { caja(c, '#8a5533', x - 27, -206, 54, 38, 2); caja(c, col, x - 22, -201, 44, 28); poli(c, CREMA, x - 22, -173, x - 4, -190, x + 8, -180, x + 22, -173); }
    const mesa = (x) => { caja(c, '#5b3524', x - 4, -100, 8, 30); poli(c, CREMA, x - 31, -112, x + 31, -112, x + 35, -90, x + 20, -94, x + 6, -88, x - 10, -94, x - 24, -88, x - 35, -90); };
    const silla = (x, d) => { linea(c, '#5b3524', 6, x - d * 17, -130, x - d * 15, -92, x + d * 12, -92); linea(c, '#5b3524', 5, x - d * 15, -92, x - d * 15, -72); };
    silla(-268, 1); persona(c, -268, -94, { ropa: COBALTO, cabello: 'largo', pelo: '#c2571f', piel: 0, mano: [27, -27] }, t);
    silla(-172, -1); persona(c, -172, -94, { mira: -1, ropa: '#4d7c5b', cabello: 'calvo', barba: 1, pelo: '#d9d2c8', piel: 1, mano: [-25, -24] }, t); mesa(-220);
    caja(c, '#fff', -240, -120, 24, 8, 4); caja(c, ROJO, -198, -128, 9, 16, 2); caja(c, '#2f6b4f', -216, -140, 9, 28, 3);
    // Camarero con sopera
    persona(c, -62, -70, { pie: 1, ropa: '#fff', cabello: 'corto', pelo: '#1f1714', piel: 2, mano: [32, -36] }, t); caja(c, TINTA, -78, -116, 32, 30, 3);
    caja(c, '#aab4bf', -52, -157, 50, 5, 2); caja(c, '#fff', -45, -173, 36, 17, 7); disco(c, ROJO, -27, -175, 3.5);
    const h = (t * 12) % 22; c.strokeStyle = `rgba(255,255,255,${1 - h / 22})`; c.lineWidth = 3; for (const x of [-36, -20]) { c.beginPath(); c.moveTo(x, -178 - h); c.quadraticCurveTo(x + 6, -184 - h, x, -190 - h); c.stroke(); }
    silla(44, 1); persona(c, 44, -94, { ropa: MOSTAZA, cabello: 'moño', pelo: '#1f1714', piel: 2, mano: [26, -34] }, t);
    silla(140, -1); persona(c, 140, -94, { mira: -1, ropa: ROJO, cabello: 'corto', pelo: '#5a3420', piel: 3, mano: [-26, -34] }, t); mesa(92);
    for (const x of [73, 111]) { poli(c, '#8e2740', x - 5, -136, x + 5, -136, x, -126); linea(c, '#fff', 2, x, -127, x, -117); } poli(c, '#6d3b72', 84, -113, 84, -121, 104, -121, 100, -113);
    for (const x of [-222, -66, 90]) lampara(c, x, b, 6);
  },
  // Mirador: la pared del fondo es de cristal, así que se ve el paisaje de verdad
  (c, t, b) => {
    c.fillStyle = 'rgba(255,248,232,.2)'; c.fillRect(-305, -245, 500, 150); caja(c, '#24508f', -305, -102, 610, 50); caja(c, '#c79a62', 170, -245, 140, 192);
    for (const x of [-250, -100, 50, 170]) caja(c, CREMA, x - 3, -245, 6, 145); caja(c, CREMA, -305, -106, 610, 6);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (const x of [-210, -50, 110]) { c.beginPath(); c.moveTo(x, -245); c.lineTo(x + 18, -245); c.lineTo(x - 42, -106); c.lineTo(x - 60, -106); c.fill(); }
    const butaca = (x, d) => { caja(c, ROJO, x - 22 - d * 8, -140, 20 + 8, 62, 9); caja(c, '#b32920', x - 26, -98, 54, 20, 7); caja(c, TINTA, x - 3, -80, 6, 10); };
    butaca(-250, 1); persona(c, -246, -96, { ropa: MOSTAZA, cabello: 'largo', pelo: '#2d1c16', piel: 1, mano: [22, -58] }, t); caja(c, TINTA, -236, -163, 21, 9, 3);
    butaca(-186, 1); persona(c, -182, -96, { ropa: '#6fc1b2', cabello: 'corto', pelo: '#d9d2c8', piel: 0, mano: [30, -18] }, t);
    persona(c, -92, -70, { pie: 1, ropa: ROJO, cabello: 'moño', pelo: '#c2571f', piel: 3, mano: [30, -44] }, t);
    c.save(); c.translate(-44, -28); c.scale(0.72, 0.72); persona(c, 0, -58, { pie: 1, ropa: MOSTAZA, pantalon: COBALTO, cabello: 'corto', pelo: '#c2571f', piel: 3, mano: [24, -46] }, t); c.restore();
    butaca(66, 1); persona(c, 70, -96, { ropa: '#f2d9c0', cabello: 'corto', pelo: '#1f1714', barba: 1, piel: 2, mano: [26, -20] }, t); caja(c, CREMA, 90, -130, 13, 14, 3);
    butaca(130, 1); persona(c, 134, -96, { ropa: '#4d7c5b', cabello: 'moño', pelo: '#8b8078', piel: 1 }, t);
  },
  // Furgón
  (c, t, b) => {
    caja(c, '#a8713f', -305, -245, 610, 190); for (let y = -240; y < -60; y += 22) caja(c, '#96612f', -305, y, 610, 3);
    const maleta = (x, y, w, h, col) => { linea(c, TINTA, 4, x + w / 2 - 9, y, x + w / 2 - 9, y - 6, x + w / 2 + 9, y - 6, x + w / 2 + 9, y); caja(c, col, x, y, w, h, 5); caja(c, CREMA, x + 9, y, 5, h); caja(c, CREMA, x + w - 14, y, 5, h); };
    maleta(-290, -112, 76, 42, COBALTO); maleta(-280, -150, 60, 36, ROJO); maleta(-272, -182, 46, 30, MOSTAZA);
    // Contrabajo
    c.save(); c.translate(-180, -70); c.rotate(0.1 + b * 0.4); c.fillStyle = '#7a2f18'; c.beginPath(); c.ellipse(0, -30, 26, 30, 0, 0, 7); c.ellipse(0, -72, 20, 23, 0, 0, 7); c.fill(); caja(c, '#2a1c18', -4, -156, 8, 100, 2); linea(c, CREMA, 1.5, -2, -150, -2, -22); linea(c, CREMA, 1.5, 2, -150, 2, -22); caja(c, MOSTAZA, -9, -24, 18, 4, 1); c.restore();
    // Bicicleta
    for (const x of [-108, -34]) { c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.arc(x, -97, 25, 0, 7); c.stroke(); for (let i = 0; i < 4; i++) linea(c, '#e6d5b8', 1.3, x + Math.cos(i * 0.785) * 22, -97 + Math.sin(i * 0.785) * 22, x - Math.cos(i * 0.785) * 22, -97 - Math.sin(i * 0.785) * 22); }
    linea(c, '#6fc1b2', 6, -108, -97, -88, -134, -46, -134, -72, -97, -108, -97); linea(c, '#6fc1b2', 6, -72, -97, -91, -144); linea(c, '#6fc1b2', 6, -34, -97, -49, -150, -36, -154); caja(c, TINTA, -104, -150, 26, 7, 3);
    caja(c, '#7d4d26', -130, -196, 126, 6); maleta(-116, -226, 52, 30, '#4d7c5b'); caja(c, '#d8b27a', -54, -222, 40, 26, 2); linea(c, ROJO, 3, -34, -222, -34, -196);
    // Gallina viajera sobre su cajón
    caja(c, '#d8b27a', 26, -122, 76, 52, 2); linea(c, '#96612f', 5, 30, -118, 98, -74); linea(c, '#96612f', 5, 98, -118, 30, -74);
    const pica = Math.max(0, Math.sin(t * 2.2)) * 5; disco(c, '#fff', 60, -142, 17); poli(c, '#fff', 44, -148, 34, -166, 58, -154); disco(c, '#fff', 76, -160 + pica, 9); poli(c, MOSTAZA, 84, -163 + pica, 93, -159 + pica, 84, -156 + pica); disco(c, ROJO, 74, -170 + pica, 4); disco(c, ROJO, 79, -169 + pica, 3.5); disco(c, TINTA, 79, -162 + pica, 1.6); linea(c, MOSTAZA, 3, 57, -126, 57, -121); linea(c, MOSTAZA, 3, 65, -126, 65, -121);
    persona(c, 132, -70, { mira: -1, pie: 1, ropa: COBALTO, cabello: 'largo', pelo: '#1f1714', gorra: COBALTO, piel: 1, mano: [-27, -30] }, t); caja(c, CREMA, 92, -152, 18, 23, 2); linea(c, TINTA, 1.6, 96, -145, 106, -145); linea(c, TINTA, 1.6, 96, -139, 104, -139);
    lampara(c, -66, b, 2);
  },
];

const recibe = [null, // quien se asoma a la puerta
  { ropa: '#9c2f3d', gorra: '#9c2f3d', cabello: 'corto', piel: 2 },
  { ropa: '#fff', cabello: 'corto', pelo: '#c2571f', piel: 0, barba: 1 },
  { ropa: '#4d7c5b', cabello: 'largo', pelo: '#2d1c16', piel: 3 },
  { ropa: COBALTO, gorra: COBALTO, cabello: 'corto', piel: 0, barba: 1, pelo: '#d9d2c8' }];
const NOMBRES = ['', 'COCHE CAMA', 'RESTAURANTE', 'MIRADOR', 'FURGÓN'];

export function vagon(c, i, m) {
  const { t, giro, luz, abre, cab, bote } = m, azul = i % 2 === 1;
  const cuerpo = azul ? COBALTO : MOSTAZA, franja = azul ? MOSTAZA : COBALTO, claro = azul ? '#2f63bd' : '#f3bf4a';
  for (const x of [-232, -166, 166, 232]) rueda(c, x, 25, giro);
  for (const x of [-199, 199]) { caja(c, TINTA, x - 58, -45, 116, 14, 5); caja(c, '#3a4f7a', x - 12, -52, 24, 12, 3); }
  caja(c, TINTA, -112, -50, 224, 20, 4); caja(c, '#3a4f7a', -96, -46, 60, 12, 2); caja(c, '#3a4f7a', 20, -46, 76, 12, 2);

  c.save(); c.translate(0, -50 + bote); c.rotate(cab); c.translate(0, 50);
  // Huecos: las ventanillas crecen al abrir hasta enseñar el interior entero
  const huecos = [-222, -66, 90].map((x) => { const w = mix(106, 148, abre), y = mix(-222, -239, abre), y2 = mix(-140, -69, abre); return [x - w / 2, y, w, y2 - y, mix(13, 6, abre)]; });
  const puerta = [199, -239, 76, 180, 8];
  // Techo
  if (i === 3) {
    c.fillStyle = `rgba(255,${Math.round(mix(225, 240, luz))},${Math.round(mix(205, 170, luz))},.72)`; const cupula = new Path2D('M-236-262Q-226-326-150-328H80Q156-326 166-262'); c.fill(cupula);
    c.save(); c.clip(cupula);
    persona(c, -120, -236, { ropa: ROJO, cabello: 'corto', pelo: '#2d1c16', piel: 1, busto: 1 }, t); persona(c, -34, -236, { ropa: '#6fc1b2', cabello: 'moño', pelo: '#c2571f', busto: 1 }, t); persona(c, 60, -236, { ropa: MOSTAZA, cabello: 'corto', pelo: '#d9d2c8', piel: 2, busto: 1 }, t);
    c.restore(); c.strokeStyle = CREMA; c.lineWidth = 6; c.stroke(cupula); for (const x of [-160, -76, 10, 94]) linea(c, CREMA, 5, x, -326, x, -264);
  } else { for (const x of [-150, 0, 150]) caja(c, TINTA, x - 20, -291, 40, 12, 4); if (i === 2) { caja(c, TINTA, -236, -310, 16, 34, 2); caja(c, TINTA, -241, -314, 26, 7, 3); } }

  c.save(); c.beginPath(); for (const h of huecos) c.roundRect(...h); c.roundRect(...puerta); c.clip();
  interiores[i](c, t, m.balanceo);
  // Entre el salón y la puerta hay un tabique y luego el vestíbulo
  caja(c, azul ? '#e8c58f' : '#dcb27c', 180, -245, 130, 190); caja(c, '#7d4d26', 180, -72, 130, 20);
  persona(c, 236, -66, { mira: -1, pie: 1, saluda: 1, mano: [-24, -62 * abre - 6], ...recibe[i] }, t);
  if (luz < 1) { c.fillStyle = `rgba(18,40,84,${0.74 * (1 - luz)})`; c.fillRect(-310, -250, 620, 200); }
  if (luz > 0) { c.fillStyle = `rgba(255,214,120,${0.1 * luz})`; c.fillRect(-310, -250, 620, 200); }
  const cierra = 1 - abre; // la hoja se desliza hacia la cabeza del tren
  if (cierra > 0.01) { const x = 199 + abre * 78; caja(c, franja, x, -239, 76, 182, 8); caja(c, mezclaLuz(luz), x + 16, -220, 44, 78, 8); caja(c, CREMA, x + 8, -132, 5, 26, 2); }
  c.restore();

  // Caja con los huecos recortados
  c.beginPath(); c.roundRect(-310, -264, 620, 214, [16, 16, 8, 8]); for (const h of huecos) c.roundRect(...h); c.roundRect(...puerta);
  c.fillStyle = cuerpo; c.fill('evenodd');
  c.save(); c.clip('evenodd'); caja(c, claro, -310, -264, 620, 16); caja(c, franja, -310, -128, 620, 9); caja(c, franja, -310, -72, 620, 22); caja(c, 'rgba(16,36,74,.16)', -310, -57, 620, 7); c.restore();
  c.strokeStyle = CREMA; c.lineWidth = 4; c.beginPath(); for (const h of huecos) { c.moveTo(h[0] + h[4], h[1]); c.roundRect(...h); } c.moveTo(207, -239); c.roundRect(...puerta); c.stroke();
  // El rótulo esmaltado baja al faldón cuando el interior ocupa la pared
  if (abre < 1) { c.save(); c.globalAlpha = 1 - abre; c.fillStyle = azul ? CREMA : TINTA; c.font = '800 34px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '7px'; c.fillText(NOMBRES[i], -63, -94); c.restore(); }
  c.save(); c.globalAlpha = abre; c.fillStyle = azul ? TINTA : CREMA; c.font = '800 14px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '5px'; c.fillText(NOMBRES[i], -63, -57.5); c.restore();
  // Cubierta
  if (i !== 3) caja(c, TINTA, -318, -282, 636, 22, [14, 14, 4, 4]); else { caja(c, TINTA, -318, -278, 82, 18, [12, 4, 4, 4]); caja(c, TINTA, 166, -278, 152, 18, [4, 12, 4, 4]); caja(c, TINTA, -236, -266, 402, 6); }
  c.restore();
  // Estribo
  if (abre > 0) { caja(c, CREMA, 199, mix(-60, -48, abre), 76, 7, 3); }
}
const mezclaLuz = (l) => `rgb(${Math.round(mix(38, 255, l))},${Math.round(mix(62, 226, l))},${Math.round(mix(108, 150, l))})`;

// Fuelle y tope entre dos vagones: se abre y se cierra con los tirones
export function enganche(c, x1, x2, tender) {
  const g = x2 - x1; if (g <= 0 || g > 140) return;
  caja(c, TINTA, x1 - 6, -50, 14, 14, 3); caja(c, TINTA, x2 - 8, -50, 14, 14, 3);
  const n = 7; c.strokeStyle = ROJO; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x1 + 4, -43);
  for (let i = 1; i < n; i++) c.lineTo(x1 + (g * i) / n, i % 2 ? -52 : -34); c.lineTo(x2 - 4, -43); c.stroke();
  if (tender) return;
  for (let i = 0; i < 6; i++) { const w = g / 6 + 0.5; caja(c, i % 2 ? '#2b426f' : '#1a2f5c', x1 + (g * i) / 6, -222 + (i % 2) * 5, w, 154 - (i % 2) * 10); }
}

export function maquina(c, m) {
  const { t, giro, luz, cab, bote } = m;
  // Ténder
  for (const x of [-272, -196]) rueda(c, x, 25, giro);
  caja(c, TINTA, -304, -52, 460, 16, 4);
  // Ruedas motrices y bielas
  const R = 45, xs = [-92, 8, 108];
  for (const x of xs) rueda(c, x, R, giro, 8);
  for (const x of [196, 252]) rueda(c, x, 24, giro);
  const a = giro / R, bx = Math.cos(a) * 21, by = Math.sin(a) * 21;

  c.save(); c.translate(0, -50 + bote); c.rotate(cab); c.translate(0, 50);
  poli(c, '#22283a', -296, -176, -276, -196, -250, -188, -228, -204, -204, -190, -184, -198, -168, -176);
  caja(c, MOSTAZA, -308, -180, 148, 128, 6); caja(c, COBALTO, -308, -180, 148, 12, 4); caja(c, COBALTO, -296, -152, 124, 78, 5);
  c.fillStyle = CREMA; c.font = '800 44px Barlow'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P·N', -234, -111);
  // Caldera
  caja(c, COBALTO, -40, -186, 262, 104, [10, 30, 30, 10]); caja(c, '#2f63bd', -40, -178, 250, 14, 7);
  for (const x of [20, 86, 152]) caja(c, MOSTAZA, x, -186, 7, 104);
  caja(c, TINTA, 196, -192, 62, 114, [6, 34, 34, 6]); disco(c, '#2b426f', 236, -134, 19); disco(c, MOSTAZA, 236, -134, 5);
  c.fillStyle = MOSTAZA; c.beginPath(); c.arc(54, -186, 23, Math.PI, 0); c.fill(); caja(c, MOSTAZA, 28, -190, 52, 8, 3);
  c.fillStyle = ROJO; c.beginPath(); c.arc(126, -186, 14, Math.PI, 0); c.fill();
  poli(c, TINTA, 208, -188, 202, -262, 246, -262, 238, -188); caja(c, ROJO, 196, -274, 56, 15, 4);
  // Farol
  if (luz > 0) { const g = c.createLinearGradient(262, 0, 460, 0); g.addColorStop(0, `rgba(255,240,170,${0.6 * luz})`); g.addColorStop(1, 'rgba(255,240,170,0)'); poli(c, g, 266, -204, 460, -262, 460, -130, 266, -186); }
  caja(c, MOSTAZA, 240, -210, 28, 28, 6); disco(c, luz > 0.5 ? '#fff3b5' : CREMA, 262, -196, 9);
  // Cabina con maquinista
  caja(c, '#f2cf97', -128, -232, 84, 96); if (luz < 1) caja(c, `rgba(18,40,84,${0.5 * (1 - luz)})`, -128, -232, 84, 96);
  persona(c, -84, -138, { ropa: COBALTO, gorra: ROJO, cabello: 'corto', pelo: '#d9d2c8', barba: 1, piel: 0, busto: 1, mano: [34, -40], saluda: luz > 0.5 }, t);
  c.fillStyle = ROJO; c.beginPath(); c.roundRect(-142, -248, 108, 196, 8); c.roundRect(-124, -228, 74, 84, 8); c.fill('evenodd');
  c.strokeStyle = CREMA; c.lineWidth = 4; c.beginPath(); c.roundRect(-124, -228, 74, 84, 8); c.stroke(); caja(c, MOSTAZA, -142, -122, 108, 9);
  caja(c, TINTA, -158, -264, 142, 18, [12, 12, 4, 4]);
  caja(c, ROJO, -36, -90, 300, 14, 4); caja(c, MOSTAZA, 150, -84, 74, 34, 6);
  c.restore();
  caja(c, ROJO, 262, -66, 22, 26, 3); caja(c, TINTA, 284, -62, 14, 18, 3); poli(c, TINTA, 262, -40, 290, -40, 308, -8, 262, -8);
  linea(c, '#c9ced6', 9, xs[0] + bx, -R + by, xs[2] + bx, -R + by); linea(c, '#eef0f2', 7, xs[1] + bx, -R + by, 190 + bx * 0.9, -62); for (const x of xs) disco(c, TINTA, x + bx, -R + by, 5);
}
