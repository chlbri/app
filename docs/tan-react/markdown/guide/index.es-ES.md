---
title: 'Visión general'
summary:
  'Qué es la familia @bemedev/app*, los cuatro artefactos que produce cada máquina y
  cómo leer esta guía.'
group: start
order: 1
tags:
  - resumen
  - arquitectura
---

## La idea central

Cada paquete de la familia existe para que una sola frase sea cierta:

> La máquina define **lo que puede ocurrir**. El intérprete lo hace ocurrir. El
> contrato es la única fuente de verdad.

Una máquina se escribe como **datos puros**: estados, eventos, transiciones, guardas
por nombre, acciones por nombre. Nada en esa descripción importa React, un cliente de
red o un temporizador. Las implementaciones se asocian a los nombres más tarde. Los
tipos de TypeScript se derivan de la misma descripción, de modo que la config no
puede alejarse del código que la ejecuta.

Esta separación no es ceremonia. Es lo que permite que la misma definición alimente
un navegador, un servidor, un ejecutor de pruebas, un generador de tipos de CLI y un
sitio de documentación visual, todo sin una segunda copia de la verdad.

## Los cuatro artefactos

Una aplicación completa pasa por cuatro artefactos, en este orden:

| Artefacto   | Creado por                           | Contiene                                                                                    | Conoce                    |
| ----------- | ------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------- |
| **Config**  | `createMachine(config, types)`       | Estados, transiciones, nombres de eventos, nombres de acciones/guardas/retrasos, esquemas   | Nada externo              |
| **Types**   | el argumento `types`                 | Forma del contexto, cargas útiles de eventos, tags, rutas de estados, variante sync o async | Solo el esquema           |
| **Options** | `.provideOptions(({ assign }) => …)` | Implementaciones de acciones, guardas y retrasos                                            | Los nombres de la config  |
| **Service** | `interpret(machine, { context })`    | Estado actual, contexto actual, temporizadores, suscripciones, métodos del ciclo de vida    | La máquina + las opciones |

La config y sus tipos son portables: se pueden serializar, comparar, compartir con
una capa de API o generar con una herramienta. Las opciones son el único lugar donde
el comportamiento se encuentra con el mundo exterior. El servicio es el único lugar
donde el comportamiento adquiere estado a lo largo del tiempo.

## Los paquetes

La familia está organizada en capas. La mayoría de las aplicaciones solo instalan los
dos primeros paquetes; el resto es opcional.

| Paquete                        | Rol                                                                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/app`                 | Runtime principal: `createMachine`, `interpret`, actores, retrasos, guardas, acciones. Reexporta las opciones y los plugins. |
| `@bemedev/app-contract`        | Capa de contrato: config de máquina más superficie de tipado, sin implementaciones.                                          |
| `@bemedev/app-options`         | `createOptions(contract)`, para construir implementaciones a partir de un contrato únicamente.                               |
| `@bemedev/app-plugins`         | Runtime de plugins y utilidades integradas que usan las fábricas de opciones.                                                |
| `@bemedev/app-cli`             | Analizador AST y generador de registro (`app.gen.ts`, `app.contract.gen.ts`).                                                |
| `@bemedev/app-reactjs`         | Bindings de React: `useService`, `useState`, `useCan`, `useIsInside`.                                                        |
| `@bemedev/app-solidjs`         | Bindings de Solid: `createService`, `createState`, `createCan`, `createIsInside`.                                            |
| `@bemedev/app-valibot`         | Esquemas de Valibot para validar configs de máquina antes de instanciarlas.                                                  |
| `@bemedev/app-vitest`          | Secuencias declarativas de pruebas para servicios.                                                                           |
| `@bemedev/app-bemedev-plugins` | Plugins opcionales que se activan explícitamente con `.use(...)`.                                                            |

Dos paquetes del workspace dan soporte a los publicados sin publicarse por separado:
`@bemedev/interval3` (el intervalo cancelable que hay detrás de los retrasos y las
actividades) y `@bemedev/app-utils-bemedev` (el kit de tipos interno incluido en el
contrato).

## Cómo leer esta guía

La guía está dividida deliberadamente en tres tipos de capítulos:

- **Primeros pasos** — la idea, la instalación y una primera máquina que puedes
  ejecutar.
- **Conceptos fundamentales** — un capítulo por cada pieza del modelo: estados,
  eventos, contexto, guardas, acciones, tiempo, jerarquía, tags, tipado, servicios y
  React.
- **Flujos** — recorridos de extremo a extremo que siguen una sola preocupación por
  toda la pila, desde la escritura hasta el renderizado.

Si eres nuevo en los statecharts, lee **Por qué los statecharts** antes que nada. Si
quieres ver el modelo aplicado, salta a los **Recorridos por máquinas** y elige una
página cuyo tema ya conozcas: un semáforo, una máquina expendedora, un cajero
automático.

## Las reglas de diseño

Cinco reglas explican la mayoría de las decisiones de API de la familia:

1. **Las configs son datos puros.** Son serializables, clonables y comparables. Una
   config nunca importa un efecto secundario.
2. **Nombres, no referencias.** Las acciones, las guardas y los retrasos son cadenas
   de texto dentro de la config. Las implementaciones se intercambian de forma
   independiente, y las herramientas pueden extraer cada nombre de forma estática.
3. **El contrato es la única fuente de verdad.** Los eventos, el contexto, los tags,
   las rutas de estados y la superficie de opciones se derivan de un único esquema.
4. **Sync es opcional.** Async es el runtime por defecto. `sync: true` proporciona
   procesamiento instantáneo de eventos para lógica puramente local.
5. **Las descripciones son metadatos.** Se puede adjuntar prosa para humanos y
   agentes sin contaminar la config ejecutable.

## Un primer vistazo

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const toggleMachine = createMachine(
  {
    initial: 'off',
    states: {
      off: { tags: ['dark'], on: { TOGGLE: '/on' } },
      on: { tags: ['lit'], on: { TOGGLE: '/off' } },
    },
  },
  {
    context: type({ switches: 'number' }),
    eventsMap: type({ TOGGLE: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: { count: assign('switches', ({ context }) => context.switches + 1) },
}));
```

`off` y `on` son los únicos estados legales. `TOGGLE` es el único evento legal. No
hay ningún booleano `isOn` que pueda desincronizarse de `isOff`, porque la máquina no
puede estar en ambas posiciones a la vez. Los siguientes capítulos explican cada una
de esas palabras en profundidad.

## Siguientes pasos

- [Por qué los statecharts](/docs/why-statecharts) — el problema que resuelve el
  modelo.
- [Instalación](/docs/installation) — añade los paquetes a un proyecto.
- [Tu primera máquina](/docs/first-machine) — config, opciones, servicio y React.
- [Recorridos por máquinas](/docs/machines) — veinte máquinas explicadas de extremo a
  extremo.
