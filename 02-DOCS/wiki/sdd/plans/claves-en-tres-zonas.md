---
type: plan
title: Plan — Las claves, en las tres zonas de RSC
description: Cómo se cumple la spec claves-en-tres-zonas sobre sueltas.js, extension.js y panel.js.
timestamp: 2026-11-30T15:30:00Z
topic: sdd
slug: claves-en-tres-zonas
spec: ../specs/claves-en-tres-zonas.md
branch: claves-en-tres-zonas
status: approved-autopilot
---

# Plan — Las claves, en las tres zonas de RSC

## Arquitectura

Todo el criterio vive en `extension/src/sueltas.js`, que ya sabe dónde hay claves y de quién son. La
extensión solo pasa datos y atiende un botón nuevo; el panel pinta.

- **Proyectos para las claves** — `proyectosConClaves()`: la raíz si es aplicación, los de
  `subproyectos.cuales()` (git propio, dos niveles) y las carpetas de primer o segundo nivel con un
  manifiesto de `DE_UNA_APP`. Por cada uno: sus ficheros de claves (`.env*` sin los de ejemplo), los
  nombres puestos, los que espera su `.env.example` y los `# opcional`. Mismas exclusiones y tope que
  `subproyectos` (30). `buscar()` y `paraProteger()` no cambian: las sueltas nunca miran el segundo
  nivel.
- **Catálogo de RSC** — `catalogo()`: lee `ids` y `env_vars` del `providers.yaml` del arnés de la
  carpeta (`.rsc/skills/harness/references/`) o, si no, del que va dentro de la barra
  (`media/harness/node_modules/@ericrisco/rsc/…`). Lectura por líneas, sin dependencias, con tope y
  guardado por ruta y fecha de cambio.
- **Reparto** — `aQuien()` sigue el orden de la spec (herramienta que la espera → proyecto que la
  tiene → detector del catálogo → prefijo de herramienta o del catálogo → prefijo con cola de
  credencial → sin dueño). `reparto()` devuelve además `copias: [{ proyecto, nombre, claves, donde,
  ficheros }]`.
- **Lo apuntado** — `01-TOOLS/claves-en-su-sitio.json`: `{ "_": "explicación", "ficheros": { "<ruta>":
  ["NOMBRE", …] } }`. `dejarDondeEstan()` añade las sueltas de ahora; `resumen()` quita lo apuntado
  antes de contar. `buscar()` no cambia (lo usan `paraProteger` y `dondeMasEstan`).
- **Encargo** — `encargo()` añade un bloque para las copias y deja de mandar a crear herramientas sin
  pruebas (ya no llegan).
- **Extensión** — `verConexiones()` manda `deProyectos: sueltas.clavesDeLosProyectos()`. Ruta nueva
  `dejarClavesDondeEstan` → `sueltas.dejarDondeEstan()`, aviso si falla, y repinta.
- **Panel** — en la tarjeta: línea por copia, botón «Déjalas donde están», y «Esto no está bien» solo
  para el dueño equivocado. Bloque «De tus proyectos» en Conexiones, con «Que me ayude a ponerla».

## Tareas

| # | Tarea | Criterio | Riesgo | Comprobación |
|---|---|---|---|---|
| T1 | Proyectos para las claves y segundo nivel con manifiesto | 8 | 1 | humo: proyecto de 2.º nivel sin git sale con sus claves y no es suelto |
| T2 | Catálogo de RSC | 5 | 1 | humo: RESEND_API_KEY → RESEND; sin catálogo, sin romperse |
| T3 | Reparto en seis pasos y copias | 1, 3, 4, 6 | 1 | humo: la captura, ACCESO sin dueño, PEXELS por montar, herramienta gana |
| T4 | Encargo con copias | 2 | 1 | humo: nombra proyecto, sin `_TEMPLATE`, sin valores |
| T5 | «Déjalas donde están» | 7 | 1 | humo: apunta sin valores, deja de contar, clave nueva vuelve |
| T6 | «De tus proyectos» | 9, 10 | 1 | humo: falta una → botón y encargo; todas → sin botón ni círculo |
| T7 | Diccionario, decisión 209, raíles | 11 | 0 | `comprobar-diccionario.js` y humo entero |

T1 → T3 → T4; T2 → T3; T5 y T6 tras T3. Ninguna en paralelo: tocan el mismo fichero.
