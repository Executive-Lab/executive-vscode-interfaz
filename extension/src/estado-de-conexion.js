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
// Siete estados (decisión 215; Jose, 02-12-2026). El color dice si conecta:
// verde sí, naranja sí pero con un aviso, rojo no, gris no se sabe. La forma
// dice si está todo (relleno) o falta algo (contorno), y la frase de al lado
// lo dice con palabras, para quien no distingue el rojo del verde.
//
//   entera             verde, relleno    conecta, y está todo
//   leFalta            verde, contorno   conecta, y falta algo o se puede añadir
//   mirar              naranja, relleno  conecta, con un aviso: caduca, está fuera
//                                        de sitio o tiene permisos para borrar
//   falla              rojo, relleno     está todo y no conecta: hay algo mal
//   leFaltaYNoConecta  rojo, contorno    no conecta y le falta algo (puede que
//                                        por eso no conecte)
//   sinProbar          gris, relleno     tiene cosas y nadie la ha probado
//   vacia              gris, contorno    está vacía, o a medio hacer

const ESTADOS = Object.freeze({
  entera: { color: 'verde', relleno: true },
  leFalta: { color: 'verde', relleno: false },
  mirar: { color: 'naranja', relleno: true },
  falla: { color: 'rojo', relleno: true },
  leFaltaYNoConecta: { color: 'rojo', relleno: false },
  sinProbar: { color: 'gris', relleno: true },
  vacia: { color: 'gris', relleno: false },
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
  } else if (p.aMedioHacer || !(p.puestas || p.conFichero || p.fueraDeSitio)) {
    cual = 'vacia';
  } else if (caducada || (prueba && !prueba.ok)) {
    // Probada y no conecta: con algo por poner, puede ser por eso; con todo, hay algo mal.
    cual = faltan || opcionales || sinFichero ? 'leFaltaYNoConecta' : 'falla';
  } else if (faltan || sinFichero) {
    // Sin una clave que hace falta no puede conectar, aunque nadie lo haya probado.
    cual = 'leFaltaYNoConecta';
  } else {
    cual = 'sinProbar';
  }
  return { cual, ...ESTADOS[cual], porMcp: mcp, conecta };
}

module.exports = { estado, porMcp, ESTADOS };
