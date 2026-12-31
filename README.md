# Paso a Nivel

Portada de una compañía ficticia de trenes lentos en la que el menú es el propio tren.

**[Subir al tren → virtuanista.github.io/paso-a-nivel](https://virtuanista.github.io/paso-a-nivel/)**

![La locomotora de Paso a Nivel parada junto al mar, con el coche cama detrás](docs/tarjeta.png)

## Qué se puede hacer

- **Conducir el tren.** Acelera y frena con inercia, y los enganches se estiran y se comprimen con cada tirón.
- **Abrir un vagón.** Al detenerse en el centro se encienden sus ventanillas, se abre la puerta y aparece su interior: coche cama, restaurante, mirador o furgón.
- **Cruzar el paisaje.** De la costa al trigal y a la montaña nevada, en capas que se mueven a distinta velocidad.
- **Volver a un vagón concreto.** Cada uno tiene su enlace, por ejemplo `#restaurante`.

## Controles

| Gesto | Qué hace |
| --- | --- |
| Rueda | Acelera hacia delante o hacia atrás |
| Arrastrar, con ratón o dedo | Lleva el tren de la mano |
| Flechas <kbd>←</kbd> <kbd>→</kbd> | Tiran del tren mientras las mantienes |
| Pulsar un vagón o su parada en la línea | Lo trae al centro |
| Botón del altavoz | Enciende o apaga el sonido (empieza apagado) |

Si tu sistema pide menos movimiento, el tren salta de vagón en vagón sin traqueteo, humo ni nieve.

## Abrirlo en local

No hay nada que compilar. Al usar módulos de JavaScript necesita un servidor estático cualquiera:

```sh
npx http-server docs
```

## Cómo está hecho

HTML, CSS y JavaScript sin dependencias. Todo el dibujo se hace en un `canvas` y el sonido se genera con WebAudio.

- `docs/js/tren.js`: la física. La máquina tira y cada vagón cuelga del anterior con un muelle amortiguado.
- `docs/js/paisaje.js`: las capas del paisaje y su paso de costa a trigal y a nieve.
- `docs/js/vagones.js`: la máquina, los vagones, los interiores y los pasajeros.
- `docs/js/sonido.js`: rodar, juntas del carril, silbato y campanilla.
- `docs/js/principal.js`: gestos, rótulos y bucle de dibujo.

La letra es [Barlow Condensed](https://github.com/jpt/barlow), incluida en `docs/fuentes/` con su licencia SIL OFL 1.1.

## Licencia

[MIT](LICENSE).

Hecho por [Pepe Alvar](https://github.com/virtuanista).
