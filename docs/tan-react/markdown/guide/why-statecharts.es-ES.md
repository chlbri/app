---
title: 'Por qué los statecharts'
summary:
  'Por qué unos booleanos dispersos crean interfaces imposibles y cómo un modelado de
  un estado a la vez elimina clases enteras de errores en tiempo de diseño.'
group: start
order: 2
tags:
  - concepts
  - statecharts
---

## La trampa de las banderas

La mayoría de las interfaces empieza con unos cuantos booleanos inocentes:

```ts
let isLoading = false;
let hasError = false;
let isIdle = true;
let isAuthenticated = false;
```

Cada bandera es fácil de escribir y de leer por separado. Juntas describen un mundo
mucho más amplio —y en su mayoría ilegal—. Nada impide `isLoading && isIdle`, un
spinner renderizado sobre un banner de error o una segunda petición mientras la
primera sigue en curso. Cada nueva bandera multiplica las combinaciones, y cada
combinación es un lugar donde la interfaz puede contradecirse a sí misma.

La solución habitual son más banderas: `hasLoadedOnce`, `isRetrying`, `wasCancelled`.
El espacio de estados crece más rápido que el código. Los revisores no pueden
enumerar las combinaciones, así que los usuarios encuentran los errores en
producción.

## Un estado a la vez

Una máquina de estados finitos sustituye las banderas por un único hecho:

> El sistema está en exactamente **un estado** a la vez, y solo los **eventos**
> declarados pueden moverlo a otro estado.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-why" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>Un estado a la vez: idle, loading, success o error</title>
<style>
#diagram-why text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-why .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-why .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-why .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-why .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-why .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-why .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-why .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-why .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-why-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-why-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / FAILURE</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` ahora es imposible **por construcción**. Las situaciones legales se
escriben una sola vez, y el runtime rechaza todas las demás. La pregunta «¿qué está
haciendo la interfaz?» tiene una sola respuesta, no una combinación de booleanos.

## Un ejemplo concreto

Considere un botón de descarga. Con banderas, la lógica de renderizado se convierte
en una lista de comprobaciones:

```tsx
if (isLoading && !hasError && !isComplete) {
  return <Spinner />;
}
if (hasError && !isLoading) {
  return <RetryButton />;
}
if (isComplete && !isLoading) {
  return <OpenFileButton />;
}
// ...and what if two flags are true?
```

Con una máquina, el mismo botón lee un solo valor:

```tsx
const state = service.value; // 'idle' | 'downloading' | 'complete' | 'failed'
```

Las ramas imposibles desaparecen. El botón no hace cuatro preguntas; pregunta en qué
estado está la máquina.

## Qué aporta un statechart

Una máquina de estados finitos simple ya es útil. Un **statechart** la amplía con las
funciones que el software real necesita:

- **Jerarquía** — un estado puede contener estados hijos, y los hijos heredan las
  transiciones declaradas en el padre.
- **Guardas** — una transición puede ser condicional, y los primeros candidatos
  tienen prioridad.
- **Estado extendido (contexto)** — datos tipados que acompañan a la máquina sin
  convertirse en un estado, actualizados solo mediante `assign`.
- **Transiciones retardadas** — el tiempo puede mover la máquina (`after`), y salir
  del estado cancela el temporizador.
- **Transiciones sin evento** — `always` reposiciona la máquina inmediatamente al
  entrar.
- **Actividades** — trabajo repetible vinculado al ciclo de vida de un estado.
- **Actores** — emisores a los que la máquina escucha y máquinas hijas con las que se
  comunica.

No son complementos añadidos a un sustituto de los booleanos. Son la razón por la que
un statechart sigue siendo legible cuando el comportamiento es realmente complejo.

## Lo que el modelo aporta

1. **Los estados imposibles desaparecen.** Una luz verde y una roja no pueden estar
   activas a la vez si `green` y `red` son estados hermanos.
2. **El comportamiento se puede inspeccionar.** La configuración son datos. Puede
   mostrarla, compararla, probar transiciones directamente y preguntar «¿qué eventos
   son legales aquí?» sin ejecutar la interfaz.
3. **Los tipos se derivan, no se repiten.** Los payloads de los eventos, los campos
   de contexto, los tags y las rutas de estado provienen de un único esquema. Añadir
   un estado actualiza el compilador de inmediato.
4. **Las pruebas son secuencias, no conjeturas de temporización.** El mismo servicio
   que renderiza la página se puede iniciar, recibir eventos y verificar de forma
   determinista.
5. **La interfaz se convierte en una proyección.** Un componente lee el estado activo
   y envía eventos. No posee las reglas.

## Cuándo una máquina es excesiva

Un statechart no sustituye a cada `useState`. Si un valor es realmente un valor único
e independiente, sin reglas —un campo de texto, un control de volumen, un selector de
color—, un estado simple es más sencillo.

El modelo se justifica cuando **el orden de las operaciones importa**:

- un proceso de pago que no puede enviar un carrito vacío;
- una puerta que no puede bloquearse mientras está abierta;
- un flujo de autenticación con un presupuesto de reintentos;
- un reproductor multimedia cuyos controles de transporte y metadatos de pista no
  deben contradecirse;
- una cuenta atrás en la que el tiempo mismo forma parte del comportamiento.

Si puede describir la funcionalidad como «estos pasos, en este orden, con estas
condiciones», es un buen candidato.

## Cómo lo implementa esta familia

Los capítulos de [Conceptos fundamentales](/docs/states) de la guía asocian cada idea
con un elemento de la biblioteca. La versión corta:

| Idea del statechart  | Elemento en `@bemedev/app*`                                |
| -------------------- | ---------------------------------------------------------- |
| Estado               | un nodo bajo `states`, con un `initial` opcional           |
| Evento               | una clave bajo `on`, tipada por `eventsMap`                |
| Transición           | `{ target, guards, actions }` bajo `on`, `after`, `always` |
| Contexto             | un esquema `context` más acciones `assign`                 |
| Guarda               | un nombre en la config y un predicado en `options.guards`  |
| Acción               | un nombre en la config y una función en `options.actions`  |
| Movimiento retardado | `after` más un retardo con nombre en `options.delays`      |
| Runtime              | `interpret(machine)` que devuelve un servicio              |

Los capítulos siguientes desglosan cada fila. Los
[recorridos de máquinas](/docs/machines) muestran después toda la tabla en
movimiento, en veinte dominios distintos.
