---
type: verification
title: Verificación — Las claves, en las tres zonas de RSC
timestamp: 2026-11-30T17:30:00Z
topic: sdd
slug: claves-en-tres-zonas
spec: ../specs/claves-en-tres-zonas.md
branch: claves-en-tres-zonas
verdict: pasa, con la revisión independiente pendiente
---

# Verificación — Las claves, en las tres zonas de RSC

30-11-2026, rama `claves-en-tres-zonas` (sale de `circulos-de-conexion`, PR #122).

| Comprobación | Resultado |
|---|---|
| `node extension/prueba/humo.js` antes del cambio | 606 pasadas, salida 0 |
| Las 4 pruebas nuevas (209) antes del código | las 4 en rojo |
| `node extension/prueba/humo.js` después | **610 pasadas, salida 0** |
| `node docs/comprobar-diccionario.js` | «Todo el texto de pantalla respeta el diccionario.» |
| `npx @ericrisco/rsc risk` | nivel 1: un revisor, sin aprobación humana obligatoria |
| `npx @ericrisco/rsc spec gate` | pasa |
| Pantalla de Conexiones pintada con el panel falso (el caso de la captura) | «· «correo» ya la tiene: esta es una copia», Que las ordene, Déjalas donde están, Esto no está bien, «De tus proyectos» con «Que me ayude a ponerla» y sin círculo |
| Revisor con el contexto limpio (nivel 1) | ejecutado con el sí de Jose. Seis hallazgos: cinco arreglados (dueño del catálogo solo si es único, `# opcional` en la línea de arriba, tope de 600 carpetas, el botón solo con claves, nombres limpios) y uno aceptado (más de 30 proyectos) |
| Prueba nueva «209: lo que trajo la revisión…» | en rojo antes del arreglo, en verde después |
| `node extension/prueba/humo.js` tras la revisión | 608 pasadas; 3 fallaron por correr dos baterías a la vez y pasan solas (`HUMO_SOLO`) |
| VS Code de verdad (`probar-en-vscode`) | no ejecutado |

## Criterio por criterio

| Criterio | Prueba |
|---|---|
| 1, 2, 8 | `209: la copia suelta de la clave de un proyecto se dice como copia…` |
| 3, 4, 5, 6 | `209: de quién es una clave suelta, en el orden de RSC…` |
| 7 | `209: «Déjalas donde están» se apunta en la carpeta…` |
| 9, 10 | `209: «De tus proyectos» en Conexiones…` |
| 3, 7, 9 (hallazgos de la revisión) | `209: lo que trajo la revisión…` |
| 11 | `comprobar-diccionario.js` |

## Pruebas antiguas puestas al día, con su porqué

- `cada clave suelta sabe a qué herramienta va`: `DRIVE_FOLDER_ID` pasa de «DRIVE, por montar» a sin
  dueño (regla fija 1 de `harness`; decisión 209).
- `un desorden enorme no se convierte en una pared`: «Esto no está bien» ya no manda al registro de
  decisiones; la tarjeta trae «Déjalas donde están».
- `se adapta: lo que lee del disco…` siguió en rojo hasta corregir `ideas.lasClaves`: sin eso, los
  ajustes con prefijo (`DEBUG_MODE`) contaban como «claves sueltas».

## Rollback

Revertir el commit de la rama. No hay datos que migrar: `01-TOOLS/claves-en-su-sitio.json` solo existe
donde alguien pulsó el botón, y sin el código nadie lo lee.
