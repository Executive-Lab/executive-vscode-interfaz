---
type: spec
title: Las claves, en las tres zonas de RSC
description: La barra reparte las claves como RSC — herramientas en 01-TOOLS, proyectos que se leen y no se tocan, y sueltas — en vez de inventarse herramientas por el prefijo del nombre. Una copia suelta de la clave de un proyecto se dice como tal; «Déjalas donde están» se recuerda en la carpeta; y Conexiones enseña las claves de cada proyecto, con «Que me ayude a ponerla» si le falta alguna.
tags: [sdd, spec, conexiones, claves, sueltas, proyectos, rsc]
timestamp: 2026-11-30T15:00:00Z
topic: sdd
slug: claves-en-tres-zonas
branch: claves-en-tres-zonas
status: approved-autopilot
---

# Spec — Las claves, en las tres zonas de RSC

> Estado: **aprobada en autopiloto**, 30-11-2026. Jose: «1. En la carpeta. 2, sí, que me ayude a
> ponerla. 3, todo seguido, dale!». Cubre spec, plan, código, pruebas y PR; no la fusión ni la
> publicación, que siguen siendo suyas. La versión no sale antes del miércoles 2-12-2026.
> Hereda la [constitución](../constitution.md) y las decisiones 104, 105, 135, 167, 195 y 208 de
> `docs/decisiones.md`. Sale de la rama de la 208 (`circulos-de-conexion`, PR #122).

## Problem & why

Jose, 30-11-2026, con una captura. Un arnés con forma de monorepo: en la raíz `.rsc.json`, `01-TOOLS`,
`02-DOCS` y un `03-PROJECTS/` con aplicaciones dentro. Una de ellas, con su `package.json` y su `.env`,
lee un ajuste suyo, `<APP>_ODOO_ACCESO=write`. En el `.env` de la raíz había una copia de esa línea.
La barra decía:

> Hay 1 clave fuera de sitio · <APP> — sin conexión todavía, por montar: 1 clave · Que las ordene

y el encargo pedía crear `01-TOOLS/<APP>/` desde `_TEMPLATE`, con su prueba de conexión. Jose: *«los
env que están dentro de proyectos sí están bien, no? … fíjate que es un ajuste de un proyecto»*, y
después: *«tienes que seguir el esquema de RSC harness»*.

Lo que dice RSC (`ericrisco/rsc-harness`, leído el 30-11-2026, versión del 25-11):

- `01-TOOLS` es para operar, no para que funcione una aplicación: *«Operations, not runtime. The SDK
  that the app consumes in production does not live here — it lives in the corresponding product
  repo.»* (plantilla de `01-TOOLS/README.md`).
- Lo de dentro de un proyecto se lee para detectar y **nunca** se mueve, renombra, modifica ni borra
  (`skills/harness`, regla fija 4).
- *«No speculative tools»*: una herramienta solo se crea si hay pruebas: un detector del catálogo
  (`providers.yaml`) la encontró en el código, o la persona la pidió por su nombre (regla fija 1).
- Un proyecto es una carpeta de primer nivel con manifiesto (`harness`) o un repositorio git anidado
  (`tidy`). La raíz es el espacio de trabajo.

La barra rompe tres de esas cosas:

1. **Se inventa herramientas.** Toma el prefijo de cualquier `NOMBRE=valor` como proveedor. `<APP>`
   es el nombre de una aplicación, no un proveedor, y el encargo manda montarlo en `01-TOOLS`.
2. **No ve que la clave suelta es de un proyecto.** El proyecto tiene esa misma clave en su sitio; la
   de la raíz es una copia. Lo útil es decirlo, no mudarla a una herramienta.
3. **«Están bien donde están» no se recuerda.** «Esto no está bien» le pide al asistente que lo
   apunte en el registro de decisiones, pero la barra no lee ese registro: vuelve a avisar. Y «Ahora
   no» solo calla una semana, y solo en ese ordenador.

Y falta una zona: las claves de los proyectos no salen en Conexiones. Una web que se despliega en
Vercel tiene su `.env` en su carpeta, y la barra no dice si le falta alguna.

## Cost of not building it

Cada arnés con una aplicación dentro y una copia de su configuración arriba recibe un aviso rojo con
un botón que, si se pulsa, crea una herramienta falsa en `01-TOOLS` (con su prueba de conexión
imposible) y le pide al asistente mover la configuración de una aplicación. La persona no técnica no
tiene forma de saber que el aviso miente, y la única salida que le queda es callarlo una semana. En
un monorepo como el de la captura pasa en cada apertura. Y las claves que le faltan a un proyecto no
se ven hasta que el proyecto falla.

## The cheapest alternative

Quitar el prefijo como forma de repartir: toda clave sin herramienta que la espere sería «sin dueño»
y se le preguntaría al asistente. Arregla el invento de herramientas, pero pierde lo que ganó la
decisión 104 (`PEXELS_API_KEY` suelta dice Pexels, que no está en el catálogo de RSC), no dice que la
clave es una copia de un proyecto, no recuerda «están bien aquí» y no da zona a los proyectos. Cubre
un tercio del problema.

## Goals

- Toda clave que la barra enseña cae en una de las tres zonas de RSC: herramienta, proyecto o suelta.
- Una clave suelta solo se manda a una herramienta si hay pruebas de que ese proveedor existe.
- Una clave suelta que un proyecto ya tiene se dice como copia de ese proyecto.
- «Déjalas donde están» se recuerda en la carpeta, para todos los que la abren.
- Conexiones enseña las claves de cada proyecto, sin moverlas, y con «Que me ayude a ponerla» cuando
  le falta alguna.

## Non-goals / out of scope

- **Probar las claves de un proyecto.** RSC no las gestiona: no hay `test_connection` para ellas, y
  el círculo de la 208 significa «conecta». No llevan círculo.
- **Escribir dentro de un proyecto.** La barra no rellena, mueve ni borra nada de un proyecto; el
  botón es un encargo al asistente, que lee sus reglas primero.
- **Leer las claves de producción** (paneles de Vercel, Coolify…). Solo se dice que existen, en el
  encargo.
- **Cambiar qué es un proyecto para el apartado Proyectos** (git, guardar, subir: decisión 195). Esa
  lista sigue pidiendo un git propio.
- **`requirements.txt` como manifiesto.** La 135 lo descartó con su porqué; Jose retiró la issue a RSC
  el 30-11.
- **Distinguir ajustes de secretos.** RSC no lo hace; el caso se resuelve por la zona.
- **Mover los ficheros de acceso de un proyecto, o cambiar `paraProteger`.** Las claves de un
  proyecto se siguen tapando y siguen fuera de las copias, como hoy.
- **Un catálogo propio de proveedores.** Se usa el de RSC tal cual.

## Users & context

Quien lleva una pyme y no es técnico, con un arnés RSC que tiene aplicaciones dentro: un monorepo
con `03-PROYECTOS/`, una web hecha con React en una carpeta de primer nivel, o la raíz entera siendo
una aplicación. Abre Conexiones para saber si todo está bien, y no sabe qué es un `.env`.

## Qué podrá hacer el usuario

- Abrir Conexiones (tools) en un arnés montado, con o sin proyectos.
- En la tarjeta «Hay N claves fuera de sitio»:
  - pulsar **Que las ordene**, como hoy, con un encargo que ya no inventa herramientas y que trata
    las copias de un proyecto como copias;
  - pulsar **Déjalas donde están**, que apunta en la carpeta que esas claves, en ese fichero, están
    bien, y la tarjeta deja de contarlas;
  - pulsar **Esto no está bien**, que ahora solo sirve para decir que una clave es de otra
    herramienta.
- En el bloque **De tus proyectos**, ver por cada proyecto cuántas claves tiene puestas y cuántas le
  faltan, y pulsar **Que me ayude a ponerla** (o **ponerlas**) en uno al que le falte alguna.

## Qué resultado obtiene

Referencia comprobable a máquina, sin persona que la apruebe antes (autopiloto): la queda como
`review-after` en `02-DOCS/wiki/sdd/progress/claves-en-tres-zonas.md`.

En la carpeta de la captura, reproducida en la prueba (raíz con arnés, `03-PROJECTS/<app>/` con
`package.json` y `.env` con `<APP>_ODOO_ACCESO`, y la misma línea en el `.env` de la raíz):

- La tarjeta dice `Hay 1 clave fuera de sitio` y la línea `· «<app>» ya la tiene: esta es una copia`.
  No sale `por montar`, ni en la tarjeta ni en «Por montar».
- El encargo de «Que las ordene» nombra el proyecto y su fichero, pide comprobar que nada lee la
  copia de ahí antes de quitarla, y no contiene `01-TOOLS/<APP>` ni `_TEMPLATE`.
- Tras «Déjalas donde están», la tarjeta desaparece, y vuelve si se añade otra clave a ese fichero.
- «De tus proyectos» lista `«<app>»` con sus claves puestas; si su `.env.example` pide una que no
  está, dice cuántas faltan y trae «Que me ayude a ponerla».

## Qué debe respetar

- **RSC** (`skills/harness`): regla fija 1 (nada de herramientas sin pruebas) y 4 (lo de un proyecto
  no se toca); `01-TOOLS` para operar, no para aplicaciones.
- **104**: una clave como `PEXELS_API_KEY` suelta sigue diciendo de quién es aunque no tenga carpeta.
- **105 y 180**: los ficheros de acceso siguen su camino; nada cambia para ellos.
- **135, 167 y 195**: lo de una aplicación o un proyecto con git no es desorden; sus claves siguen en
  `paraProteger` (tapadas en lo que se enseña y fuera de las copias).
- **P1**: todo lo que se dice que falta trae un botón que hace algo.
- **P2**: todo texto nuevo pasa por `docs/diccionario.md` antes de escribirse.
- **P4**: lo de la persona no se toca; la barra no escribe dentro de un proyecto.
- **146 y 208**: el círculo dice «conecta»; las claves de un proyecto no lo llevan.
- **Valores**: ninguna pantalla ni encargo lleva el valor de una clave. Lo que se apunta en la
  carpeta son nombres, nunca valores.
- **188**: lecturas con tope; Conexiones no se atasca en un monorepo con muchas carpetas.

## Cómo lo demuestra

- `extension/prueba/humo.js` con pruebas nuevas por criterio, sobre carpetas de mentira (la captura,
  una web de primer nivel, una raíz que es aplicación, un monorepo con git) y mutaciones que las
  tumben. Salida guardada en `02-DOCS/wiki/sdd/verifications/claves-en-tres-zonas.md`.
- `node docs/comprobar-diccionario.js` en verde.
- La batería entera sin rojos nuevos.

## Behaviour

**Qué es un proyecto para las claves** (zona 2):
- la raíz, si es una aplicación (167);
- una carpeta de primer o segundo nivel con su propio git (195);
- una carpeta de primer o segundo nivel con uno de los cinco manifiestos de `harness` (nuevo para el
  segundo nivel: el caso de la captura).

Sin entrar en carpetas con punto, `node_modules`, `01-TOOLS` ni `02-DOCS`, sin seguir enlaces y con
tope.

**De quién es una clave suelta**, en este orden:
1. Una herramienta de `01-TOOLS` la espera en su `.env.example` → esa herramienta (como hoy).
2. Un proyecto tiene esa misma clave puesta → **copia de ese proyecto**.
3. El catálogo de RSC la nombra en sus detectores → ese proveedor.
4. Su prefijo es el de una herramienta que ya existe o un proveedor del catálogo → ese.
5. Su prefijo va seguido de algo que suena a credencial (`_API_KEY`, `_TOKEN`, `_SECRET`…) → ese
   proveedor, por montar (lo de la 104).
6. Si no, **sin dueño claro**: se le pregunta al asistente. Nunca «por montar».

El catálogo es el `providers.yaml` del arnés de esa carpeta; si no está, el que va dentro de la barra;
si tampoco, se reparte sin él.

**Error**: si no se puede leer un proyecto o el catálogo, se sigue sin él; la tarjeta no desaparece
por un fallo de lectura ni se cae Conexiones.

**«Déjalas donde están»** apunta, en un fichero de la carpeta que viaja con git, el fichero y los
nombres de sus claves sueltas en ese momento. Esas dejan de contar como fuera de sitio. Una clave
nueva en ese fichero sí cuenta. Si no se puede escribir, se dice y no se calla nada.

**«De tus proyectos»** sale en Conexiones si hay algún proyecto con claves o con `.env.example`:
- una línea por proyecto: sus claves puestas;
- si su `.env.example` pide claves que no están puestas (sin contar las `# opcional`, 208): cuántas
  faltan y el botón;
- el encargo dice qué proyecto, qué claves (nombres), qué leer antes (sus reglas, como los botones de
  Proyectos), que pregunte el valor o diga dónde se saca, que lo ponga solo donde lo lee su código, que
  no toque nada más, que no imprima valores, y que si el proyecto se publica en una plataforma, diga
  que en producción va en su panel.

## Acceptance criteria

1. Dado el arnés de la captura, cuando se piden las sueltas, entonces la clave de la raíz sale como
   copia del proyecto y no como herramienta «por montar», y «Por montar» no la lista.
2. Dado ese arnés, cuando se arma el encargo de «Que las ordene», entonces nombra el proyecto, pide
   comprobar qué lee la copia antes de quitarla, no lleva `01-TOOLS/<APP>` ni `_TEMPLATE`, y no lleva
   ningún valor.
3. Dado un `.env` de la raíz con `<APP>_ODOO_ACCESO=write` y ningún proyecto que la tenga, cuando se
   reparte, entonces es «sin dueño claro», no «por montar».
4. Dado un `.env` de la raíz con `PEXELS_API_KEY`, cuando se reparte, entonces sigue saliendo PEXELS
   por montar (104).
5. Dada una clave suelta con un nombre que el catálogo de RSC detecta (p. ej. `RESEND_API_KEY`),
   cuando se reparte, entonces va a RESEND, y sin catálogo legible el reparto sigue sin romperse.
6. Dada una clave que una herramienta espera y que un proyecto también tiene, cuando se reparte,
   entonces va a la herramienta (la regla 1 manda).
7. Dada la tarjeta con claves sueltas, cuando se pulsa «Déjalas donde están», entonces queda apuntado
   en la carpeta, sin valores, la tarjeta deja de contarlas, y una clave nueva en ese fichero vuelve a
   contar.
8. Dado un proyecto de segundo nivel con manifiesto y sin git, cuando se listan los proyectos para
   las claves, entonces sale, con los nombres de sus claves puestas; su `.env` no cuenta como fuera
   de sitio (las sueltas nunca miran el segundo nivel), y lo que se protege no cambia.
9. Dado un proyecto cuyo `.env.example` pide dos claves y tiene una puesta, cuando se abre
   Conexiones, entonces «De tus proyectos» dice que le falta una y trae «Que me ayude a ponerla», cuyo
   encargo lleva el nombre de la clave, las reglas del proyecto y ningún valor.
10. Dado un proyecto con todas sus claves, cuando se abre Conexiones, entonces sale su línea sin
    botón de faltar ni círculo.
11. Todo texto nuevo está en el diccionario, y `comprobar-diccionario.js` pasa.

## Points to clarify

- **suposición tomada** — el fichero donde se recuerda «Déjalas donde están» vive en `01-TOOLS/`.
  *Base:* `01-TOOLS` es lo que la barra ya gestiona, viaja con git (y con `rsc/knowledge`) y no lleva
  valores. *Riesgo:* si RSC reservase ese sitio, habría que moverlo; se nombra en la decisión.
- **suposición tomada** — el segundo nivel basta para los proyectos con manifiesto. *Base:* la 195 ya
  mira dos niveles, y el monorepo de la captura y el de Executive Lab los tienen ahí. *Riesgo:* un
  `apps/web/` más hondo seguiría sin verse; no se escanea más hondo para sueltas, así que no da
  falsos avisos.
- **suposición tomada** — una clave suena a credencial si lo que sigue al prefijo casa con la lista
  que ya usa la barra (`KEY`, `SECRET`, `TOKEN`, `PASSWORD`, `PASSWD`, `CREDENTIAL`, `API`). *Base:*
  `SUENA_A_SECRETO` de `sueltas.js`. *Riesgo:* `<APP>_API_URL` contaría como proveedor; es el mismo
  margen de error que hoy, y «Esto no está bien» lo corrige.
- **decisión diferida** — leer el panel de una plataforma de despliegue para saber si producción
  tiene las claves.
- **área no formulable** — qué hacer cuando la copia suelta y la del proyecto tienen valores
  distintos; se deja al asistente, que mira qué lee cada una.

## Revisions

- 30-11-2026: primera versión, en autopiloto.
- 30-11-2026: el criterio 8 decía «siguen en lo que se protege». Al planificar se vio que las sueltas
  nunca miran el segundo nivel, así que ni hoy se protegían ni dejan de hacerlo; proteger más es otra
  cosa y está fuera de alcance. El criterio dice ahora lo que de verdad cambia: que salen como proyecto.
