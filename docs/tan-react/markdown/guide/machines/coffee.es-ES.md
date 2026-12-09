---
title: 'Cafetera'
summary:
  'Una receta es un viaje anidado: molienda, extracción y vertido dentro de un estado
  padre que posee la cancelación.'
group: machines
order: 3
machine: coffee
tags:
  - estados-anidados
  - jerarquía
  - after
  - guardas
---

## La idea

Preparar café no es una sola acción. Es una pequeña receta con un orden: moler,
extraer, servir. La cafetera modela ese orden con un **estado compuesto**:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-coffee" role="img" viewBox="0 0 540 200" style="display:block;width:100%;height:auto">
<title>Cafetera: brewing con grinding, extracting y pouring</title>
<style>
#diagram-coffee text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-coffee .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-coffee .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-coffee .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-coffee .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-coffee .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-coffee .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-coffee .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-coffee .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-coffee-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="190" y="20" width="160" height="48" rx="10"/><text class="state" x="270.0" y="44.0" text-anchor="middle" dominant-baseline="central">brewing</text>
<rect class="box" x="20" y="130" width="140" height="48" rx="10"/><text class="state" x="90.0" y="154.0" text-anchor="middle" dominant-baseline="central">grinding</text>
<rect class="box" x="200" y="130" width="140" height="48" rx="10"/><text class="state" x="270.0" y="154.0" text-anchor="middle" dominant-baseline="central">extracting</text>
<rect class="box" x="380" y="130" width="140" height="48" rx="10"/><text class="state" x="450.0" y="154.0" text-anchor="middle" dominant-baseline="central">pouring</text>
<path class="flow" d="M 270 68 V 95 H 90"/>
<path class="flow" d="M 270 95 H 450"/>
<path class="flow" d="M 90 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 270 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 450 95 V 126" marker-end="url(#diagram-coffee-arrow)"/></svg>
</figure>

Los estados hijos solo existen mientras `brewing` está activo. Cancelar la
preparación sale del padre, lo que hace salir de los tres estados y cancela cualquier
temporizador pendiente. Es el ejemplo más limpio de jerarquía de la galería.

La taza tiene una segunda vida más modesta: puede estar llena, retirarse de la
bandeja y volver vacía tras un retardo.

## Los estados

| Estado                | Significado                                          |
| --------------------- | ---------------------------------------------------- |
| `off`                 | Apagada.                                             |
| `ready`               | En reposo, los depósitos pueden tener agua y granos. |
| `brewing` (compuesto) | Hay una receta en curso.                             |
| `brewing.grinding`    | Molienda de los granos (1 s).                        |
| `brewing.extracting`  | Paso del agua por el café molido (1,4 s).            |
| `brewing.pouring`     | Llenado de la taza (0,9 s).                          |
| `drinking`            | La taza está fuera de la bandeja (3 s).              |
| `cleaning`            | Ciclo de descalcificación (2 s).                     |
| `maintenance`         | Sin agua o sin granos; hace falta reabastecer.       |

## Los eventos

| Evento     | Significado                                                 |
| ---------- | ----------------------------------------------------------- |
| `POWER`    | Alterna entre `off` y `ready`, o aborta a `off`.            |
| `ESPRESSO` | Inicia una receta de espresso si los depósitos lo permiten. |
| `LATTE`    | Inicia una receta de latte si los depósitos lo permiten.    |
| `CLEAN`    | Inicia el ciclo de limpieza.                                |
| `CANCEL`   | Aborta la preparación o el ciclo de limpieza en curso.      |
| `RESTOCK`  | Rellena el agua y los granos.                               |
| `DRINK`    | Retira una taza llena de la bandeja.                        |

## Flujo: preparar un espresso

1. `ready` recibe `ESPRESSO`. La guarda `canBrew` comprueba `water >= 1` y
   `beans >= 1`.
2. La acción `espresso` define la receta, llena la taza como `empty`, le da un tono
   `dark` y consume una unidad de agua y de granos.
3. La máquina entra en `brewing`, que entra automáticamente en `grinding`.
4. `after GRIND` (1 s) apunta a `/brewing/extracting`; `after EXTRACT` (1,4 s) apunta
   a `/brewing/pouring`; `after POUR` (0,9 s) apunta a `/ready` y ejecuta `finish`.
5. `finish` marca la taza como `full`, incrementa el contador de tazas y escribe un
   mensaje basado en el tono de la receta.

Un latte sigue el mismo camino con `recipe: 'latte'` y una taza clara.

## Flujo: cancelar a mitad de preparación

1. `CANCEL` se declara en el **padre** `brewing`, no en cada hijo. Apunta a `/ready`
   y ejecuta `discard` y luego `shakeCup`.
2. Salir de `brewing` sale del hijo activo (`grinding`, `extracting` o `pouring`) y
   cancela su temporizador pendiente.
3. La taza se vacía, se desecha la pastilla de café y el contador de sacudidas se
   incrementa para que la página pueda animar la taza.

Esta es la recompensa de la jerarquía: una sola transición de cancelación cubre tres
fases.

## Flujo: beber y el regreso de la taza

1. `ready` acepta `DRINK` solo cuando pasa la guarda `cupFull`.
2. Entra en `drinking` y ejecuta `drink`, que pone la taza en `none`.
3. Tras 3 segundos (`RETURN`), la máquina vuelve a `ready` y pone la taza en `empty`.
4. `POWER` durante `drinking` también devuelve la taza y luego apaga la máquina, así
   que la taza nunca queda en el limbo.

## Flujo: falta de existencias y limpieza

- Si `ESPRESSO` o `LATTE` no pasan `canBrew`, el fallback entra en `maintenance` y
  escribe un mensaje. `RESTOCK` rellena ambos depósitos y vuelve a `ready`.
- `CLEAN` entra en `cleaning`, espera 2 segundos (`WASH`) y vuelve a `ready` con un
  mensaje. `CANCEL` también se acepta durante la limpieza.

## Mecanismos de statechart

### Los estados compuestos como viaje

`brewing` tiene su propio `initial: 'grinding'` y sus propios hijos. El padre está
activo todo el tiempo, así que sus transiciones `CANCEL` y `POWER` siguen disponibles
desde cada hijo.

### Destinos absolutos

Las transiciones de los hijos usan rutas completas: `/brewing/extracting`,
`/brewing/pouring`. No hay ambigüedad sobre qué padre posee el destino.

### Guardas antes de gastar recursos

`canBrew` se ejecuta antes de que `espresso` o `latte` decrementen los depósitos. Una
guarda fallida no puede consumir agua ni granos. El fallback de mantenimiento es un
candidato aparte, así que solo se ejecuta cuando falla la guarda.

### Los retardos son duraciones de fase

Cada hijo de la preparación tiene un retardo `after`. Los retardos se leen como una
receta: 1000 ms, 1400 ms, 900 ms. La página no programa nada; renderiza la fase en la
que está la máquina.

## Pruébalo en la página interactiva

- Prepara un espresso y observa las tres subfases.
- Cancela después de la primera fase: la máquina vuelve a `ready` y el temporizador
  pendiente desaparece.
- Bebe la taza llena y luego mírala volver vacía tras 3 segundos.
- Pulsa `ESPRESSO` tras suficientes preparaciones para agotar los depósitos: la
  máquina se desvía a `maintenance`. Reabastece y vuelve a intentarlo.

## Lee el código

- [Página interactiva](/machines/coffee)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/coffee/-machine.ts)
- Conceptos relacionados: [Jerarquía y estados anidados](/docs/hierarchy),
  [Guardas](/docs/guards), [`after`](/docs/time)
