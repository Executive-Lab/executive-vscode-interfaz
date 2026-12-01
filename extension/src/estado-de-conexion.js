'use strict';

// ── El círculo de cada conexión (decisión 208) ────────────────────────────
//
// Jose, 30-11-2026: «sale con un círculo vacío si falta algo, y lleno si está
// todo, pero puede que falte algo sin que eso suponga un problema porque se
// conecta igual. Por ejemplo, en n8n yo tenía mcp y api key. Si dejas api key
// vacía parece que falta algo pero en realidad ya conecta».
//
// Antes, una clave vacía ganaba a todo: se miraba antes que la prueba. Ahora
// manda lo que se sabe de verdad, en este orden:
//
//   1. ¿Conecta? Lo dice su última prueba, mientras sus claves sigan igual
//      (decisión 146), o que un asistente la tenga conectada por MCP.
//   2. Si conecta: ¿hay algo que mirar (puede borrar, caduca, claves fuera de
//      sitio)? ¿Le falta algo, aunque conecte? Si no, está entera.
//   3. Si no conecta: ¿falló, o no hay nada, o falta lo que hace falta, o
//      simplemente no se ha probado?
//
// Seis estados, cada uno con su color y su forma (relleno o contorno). La
// forma dice lo mismo que el color, para quien no distingue el rojo del verde,
// y la frase de al lado lo dice con palabras.
//
//   vacia       rojo, contorno    no hay nada puesto, o está a medio hacer
//   falla       rojo, relleno     hay cosas, pero no conecta
//   sinProbar   gris, contorno    hay cosas, y nadie lo ha comprobado
//   mirar       naranja, relleno  conecta, pero hay algo que mirar
//   leFalta     verde, contorno   conecta, y queda algo por poner
//   entera      verde, relleno    conecta, y está todo

const ESTADOS = Object.freeze({
  vacia: { color: 'rojo', relleno: false },
  falla: { color: 'rojo', relleno: true },
  sinProbar: { color: 'gris', relleno: false },
  mirar: { color: 'naranja', relleno: true },
  leFalta: { color: 'verde', relleno: false },
  entera: { color: 'verde', relleno: true },
});

// Un servidor MCP que es esta conexión: se llama como ella (lo casa
// `mcp.conLasConocidas` por la etiqueta) y no está pendiente de aprobar.
function porMcp(proveedor, servidores) {
  return (Array.isArray(servidores) ? servidores : [])
    .some((s) => s && s.herramienta === proveedor.etiqueta && !s.sinAprobar);
}

function estado(p, { servidores = [] } = {}) {
  const prueba = p.prueba || null;
  const mcp = porMcp(p, servidores);
  const caducada = Boolean(p.caduca && p.caduca.caducada);
  const faltan = p.faltan || 0;
  const opcionales = p.faltanOpcionales || 0;
  const sinFichero = Boolean(p.pideFichero && !p.conFichero);
  const conecta = !caducada && (Boolean(prueba && prueba.ok) || mcp);

  let cual;
  if (conecta) {
    if ((prueba && prueba.ok && prueba.puedeEscribir) || p.caduca || p.fueraDeSitio) cual = 'mirar';
    else if (faltan || opcionales || sinFichero) cual = 'leFalta';
    else cual = 'entera';
  } else if (caducada || (prueba && !prueba.ok)) {
    cual = 'falla';
  } else if (p.aMedioHacer || !(p.puestas || p.conFichero || p.fueraDeSitio)) {
    cual = 'vacia';
  } else if (faltan || sinFichero) {
    cual = 'falla';
  } else {
    cual = 'sinProbar';
  }
  return { cual, ...ESTADOS[cual], porMcp: mcp, conecta };
}

module.exports = { estado, porMcp, ESTADOS };
