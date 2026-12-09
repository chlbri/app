---
title: '@bemedev/app* — la documentación'
summary:
  'La documentación escrita de la familia @bemedev/app*: el glosario, el concepto de
  statechart, su funcionamiento, los paquetes y dependencias, y las preguntas
  frecuentes.'
kind: guide
level: beginner
tags:
  - visión general
  - documentación
date: '2025-11-30'
author: chlbri
order: 4
---

# @bemedev/app\* — Conjunto de documentación

Esta carpeta contiene la documentación escrita de la familia `@bemedev/app*`: el
glosario de cada término, el concepto de statechart que hay detrás de la biblioteca,
un recorrido guiado por el funcionamiento de todo el stack y las preguntas
frecuentes.

El sitio web oficial e interactivo de documentación vive en
[`../tan-react`](../tan-react) — una aplicación TanStack Start + React que explica el
mismo contenido de forma dinámica, con máquinas reales ejecutándose en la página.

## Mapa de archivos

| Archivo                                | Contenido                                                                                                                                                          |
| :------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`glossary.md`](./glossary.md)         | Todos los términos de la familia, de `action` a `useService`, por orden alfabético.                                                                                |
| [`statechart.md`](./statechart.md)     | El concepto de statechart: estados, transiciones, guards, actores, y cómo la biblioteca asocia cada idea a un token.                                               |
| [`how-it-works.md`](./how-it-works.md) | El pipeline del contrato a la aplicación: las 10 bibliotecas, las 3 capas, la generación de código de la CLI y el ciclo de vida del intérprete.                    |
| [`dependencies.md`](./dependencies.md) | El inventario del workspace: paquetes públicos, internos incluidos en el bundle, aplicaciones, fixtures de prueba y cada dependencia externa peer o de producción. |
| [`faq.md`](./faq.md)                   | Preguntas y respuestas: instalación, conceptos, tipado, herramientas, migración a 4.0.0.                                                                           |

## Cómo leer

- **¿Eres nuevo en las máquinas de estados?** Empieza por
  [`statechart.md`](./statechart.md).
- **¿Estás evaluando la biblioteca?** Lee [`how-it-works.md`](./how-it-works.md) y
  luego revisa [`faq.md`](./faq.md).
- **¿Buscas un término?** Está en [`glossary.md`](./glossary.md).
- **¿Auditas lo que está instalado?** Lee [`dependencies.md`](./dependencies.md).

## Fuentes de verdad

Estos documentos resumen y enlazan los README de cada paquete, que siguen siendo la
referencia de cada API:

- [`packages/app/README.md`](../../packages/app/README.md) — runtime principal
- [`packages/contract/README.md`](../../packages/contract/README.md) — capa de
  contrato
- [`packages/reactjs/README.md`](../../packages/reactjs/README.md) — hooks de React
- [`packages/solidjs/README.md`](../../packages/solidjs/README.md) — primitivas de
  Solid
- [`packages/cli/README.md`](../../packages/cli/README.md) — CLI y generación de
  código
- [`packages/valibot/README.md`](../../packages/valibot/README.md) — validación de
  configuración
- [`packages/vitest/README.md`](../../packages/vitest/README.md) — secuencias de
  prueba

## Licencia

MIT — consulta los archivos `LICENSE` de los paquetes.
