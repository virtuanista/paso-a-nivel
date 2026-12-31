// Física del tren: la máquina tira, los vagones cuelgan de muelles y todo acaba parando en un vagón.
// Unidades: las del dibujo (un vagón mide 620). «s» es cuánto ha avanzado el tren por la pantalla.
export const LARGO = 620;
export const HUECO = 46;
export const PASO = LARGO + HUECO;
export const N = 5;
const V_MAX = 2300;
const TOPE = 25; // lo que un enganche puede estirarse o comprimirse
const lim = (x, m) => Math.max(-m, Math.min(m, x));

export function crearTren() {
  const tren = {
    s: 0, v: 0, a: 0, vuelta: PASO * N + 300,
    e: new Float64Array(N), ev: new Float64Array(N), // desvío de cada vagón respecto a su sitio en reposo
    cabeceo: new Float64Array(N), cabV: new Float64Array(N),
    traccion: 0, empuje: 0, arrastre: null, destino: null, rapido: false, parado: -1, quieto: 0,
  };

  const paradaEn = (indice) => { // índice global: 5 paradas por vuelta
    const k = Math.floor(indice / N);
    return k * tren.vuelta + (indice - k * N) * PASO;
  };
  const indiceCercano = (s) => {
    const k = Math.floor(s / tren.vuelta), base = k * N;
    let mejor = base, d = Infinity;
    for (let i = base; i <= base + N; i++) { const q = Math.abs(paradaEn(i) - s); if (q < d) { d = q; mejor = i; } }
    return mejor;
  };
  const siguiente = (s, sentido) => {
    let i = indiceCercano(s);
    while ((paradaEn(i) - s) * sentido < 0) i += sentido;
    return i;
  };

  tren.tocar = () => { tren.destino = null; tren.rapido = false; tren.quieto = 0; };
  tren.rueda = (d) => { tren.tocar(); tren.empuje = lim(tren.empuje + d * 2.3, 2200); };
  tren.irA = (n) => {
    const aqui = tren.s, k = Math.floor(aqui / tren.vuelta);
    let mejor = null;
    for (let j = k - 1; j <= k + 1; j++) {
      const i = j * N + n;
      if (mejor === null || Math.abs(paradaEn(i) - aqui) < Math.abs(paradaEn(mejor) - aqui)) mejor = i;
    }
    tren.empuje = 0; tren.destino = mejor; tren.rapido = true;
  };
  tren.soltar = () => { // al levantar el dedo sigue por inercia hasta la parada que toca, sin saltarse vagones
    tren.arrastre = null; tren.v = lim(tren.v, 620);
    if (Math.abs(tren.v) > 60) { tren.destino = siguiente(tren.s + tren.v * 0.12, Math.sign(tren.v)); tren.rapido = true; }
  };
  tren.avanzar = () => { tren.empuje = 0; tren.destino = siguiente(tren.s + 40, 1); tren.rapido = true; };
  tren.colocar = (n) => { // sin viaje: al cargar la página o con movimiento reducido
    tren.parado = -1; tren.s = paradaEn(Math.floor(tren.s / tren.vuelta) * N + n); tren.v = 0; tren.empuje = 0; tren.destino = null;
    tren.e.fill(0); tren.ev.fill(0);
  };
  tren.cambiarVuelta = (nueva) => {
    const k = Math.round(tren.s / tren.vuelta), resto = lim(tren.s - k * tren.vuelta, nueva / 2);
    tren.vuelta = nueva; tren.s = k * nueva + resto; // el destino es un número de parada: sigue valiendo
  };

  tren.paso = (dt) => {
    let a = 0;
    const agarrado = tren.arrastre !== null, conduce = agarrado || tren.traccion !== 0 || Math.abs(tren.empuje) > 4;
    if (agarrado) a = lim((tren.arrastre - tren.s) * 70 - tren.v * 15, 5200);
    else {
      if (tren.traccion) a += tren.traccion * (tren.v * tren.traccion < 0 ? 1500 : 850);
      if (tren.empuje) { const x = lim(tren.empuje * 9, 2600); a += x; tren.empuje -= x * dt; if (Math.abs(tren.empuje) < 4) tren.empuje = 0; }
      a -= tren.v * 0.55;
      if (!conduce) {
        tren.quieto += dt;
        if (tren.destino === null && tren.quieto > 0.05 && Math.abs(tren.v) < 330) {
          tren.destino = Math.abs(tren.v) > 50 ? siguiente(tren.s + tren.v * 0.5, Math.sign(tren.v)) : indiceCercano(tren.s);
        }
        if (tren.destino !== null) {
          const d = paradaEn(tren.destino) - tren.s, freno = tren.rapido ? 620 : 330;
          const quiero = Math.sign(d) * Math.min(tren.rapido ? 1500 : 430, Math.sqrt(2 * freno * Math.abs(d)), Math.abs(d) * 3.4);
          a = lim((quiero - tren.v) * 7, 1100);
        }
      } else tren.quieto = 0;
    }
    tren.v = lim(tren.v + a * dt, V_MAX);
    tren.s += tren.v * dt;
    tren.a = a;

    for (let i = 1; i < N; i++) {
      const k = 210, c = 9;
      let f = k * (tren.e[i - 1] - tren.e[i]) + c * (tren.ev[i - 1] - tren.ev[i]);
      if (i < N - 1) f += k * (tren.e[i + 1] - tren.e[i]) + c * (tren.ev[i + 1] - tren.ev[i]);
      tren.ev[i] += (f - a - tren.ev[i] * 1.2) * dt;
    }
    for (let i = 1; i < N; i++) {
      tren.e[i] += tren.ev[i] * dt;
      const d = tren.e[i] - tren.e[i - 1];
      if (Math.abs(d) > TOPE) { tren.e[i] = tren.e[i - 1] + lim(d, TOPE); tren.ev[i] = tren.ev[i - 1]; }
    }
    for (let i = 0; i < N; i++) { // la caja se inclina con los tirones y oscila hasta calmarse
      tren.cabV[i] += (-tren.cabeceo[i] * 95 - tren.cabV[i] * 5.5 - a * 0.0016) * dt;
      tren.cabeceo[i] = lim(tren.cabeceo[i] + tren.cabV[i] * dt, 0.022);
    }

    const cerca = indiceCercano(tren.s), d = Math.abs(paradaEn(cerca) - tren.s), n = ((cerca % N) + N) % N;
    if (tren.parado >= 0) { if (d > 34 || Math.abs(tren.v) > 130) tren.parado = -1; }
    else if (!conduce && d < 7 && Math.abs(tren.v) < 24) tren.parado = n;
  };

  // Posición del vagón i respecto al centro de la pantalla
  tren.x = (i) => {
    const V = tren.vuelta, r = tren.s - i * PASO;
    return r - Math.round(r / V) * V + tren.e[i];
  };
  return tren;
}
