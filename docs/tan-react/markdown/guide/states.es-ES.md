---
title: 'Estados'
summary:
  'La anatomía de un nodo de estado, las rutas activas, los valores de estado y la
  regla que separa los estados del contexto.'
group: concepts
order: 1
tags:
  - estados
  - configuración
---

## Un nodo, no una variable

Un estado es un nodo con nombre en un árbol. La máquina siempre está dentro de
**exactamente una ruta** de ese árbol. Esa ruta es la respuesta completa a «¿qué está
pasando ahora mismo?»

```ts
{
  initial: 'idle',
  states: {
    idle: {
      tags: ['ready'],
      on: { FETCH: { target: '/loading', actions: 'begin' } },
    },
    loading: {
      tags: ['busy'],
      after: { TIMEOUT: { target: '/error' } },
    },
    success: { tags: ['done'] },
    error: { tags: ['failed'] },
  },
}
```

La configuración raíz declara `initial: 'idle'`. Cuando arranca el servicio, entra en
`idle`. Permanece allí hasta que una transición apunta a otro estado **declarado**.
No se puede llegar a `success` estableciendo una propiedad; se llega mediante una
transición.

## Qué puede declarar un nodo de estado

| Clave        | Propósito                                                                          |
| ------------ | ---------------------------------------------------------------------------------- |
| `initial`    | El hijo al que se entra automáticamente cuando este estado es un estado compuesto. |
| `states`     | Los estados hijos. Su presencia hace que el nodo sea compuesto.                    |
| `on`         | Transiciones activadas por eventos, disponibles mientras este estado está activo.  |
| `after`      | Transiciones retardadas, armadas al entrar y canceladas al salir.                  |
| `always`     | Transiciones sin evento, evaluadas al entrar antes de cualquier evento.            |
| `entry`      | Acciones que se ejecutan cuando se entra en el estado.                             |
| `exit`       | Acciones que se ejecutan cuando se sale del estado.                                |
| `tags`       | Etiquetas que lleva el estado activo, usadas por la interfaz y los callbacks.      |
| `activities` | Trabajo repetible vinculado al ciclo de vida del estado.                           |

Solo `states` e `initial` describen la estructura. El resto describe el
comportamiento asociado a esa estructura.

## Una única ruta activa

En una máquina plana, el estado activo es un solo nombre: `idle`, `loading`,
`success`. En una máquina compuesta, la configuración activa es la ruta desde la raíz
hasta una hoja:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-states" role="img" viewBox="0 0 620 200" style="display:block;width:100%;height:auto">
<title>Ruta activa de un estado compuesto: alive y attacking</title>
<style>
#diagram-states text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-states .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-states .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-states .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-states .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-states .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-states .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-states .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-states .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-states-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="20" width="300" height="160" rx="16"/>
<text class="state" x="60" y="48" text-anchor="start" dominant-baseline="central">alive</text>
<rect class="inner" x="80" y="90" width="220" height="48" rx="10"/><text class="state" x="190.0" y="114.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 340 44 H 362"/>
<path class="flow" d="M 300 114 H 362"/>
<text class="note" x="370" y="44" text-anchor="start" dominant-baseline="central">el padre está activo</text>
<text class="note" x="370" y="114" text-anchor="start" dominant-baseline="central">el hijo está activo</text></svg>
</figure>

`alive` y `alive.attacking` son verdaderos al mismo tiempo. Las transiciones del
padre siguen estando disponibles para el hijo, salvo que el hijo declare el mismo
evento antes. Esto se trata en profundidad en
[Jerarquía y estados anidados](/docs/hierarchy).

## Valores de estado y rutas

El runtime expone el valor activo mediante `service.value`. Los estados atómicos se
leen como su nombre; los estados compuestos se leen como un valor estructurado.

En la API aparecen dos notaciones, y no son intercambiables:

- **Los destinos de configuración** usan rutas con barras: `'/loading'`,
  `'/brewing/extracting'`.
- **Las consultas de jerarquía** usan rutas con puntos:
  `hooks.isInside('alive.attacking')`.

La configuración apunta a un nodo. La consulta pregunta si la ruta activa actual
contiene ese nodo. Mantener las dos notaciones separadas evita toda una clase de
errores.

## Estados finales

Un estado terminal es un nodo normal. Por convención, la familia lo llama `final`,
pero el runtime no exige ese nombre. Un estado final puede llevar tags y transiciones
— un `RESET` de vuelta al estado inicial es un patrón habitual en la galería:

```ts
done: {
  tags: ['done'],
  on: { RESET: { target: '/idle', actions: 'reset' } },
}
```

«Final» significa «el flujo ha alcanzado su final previsto», no «la máquina está
muerta». El servicio sigue siendo legible y todavía puede recibir eventos.

## Estados versus contexto

Esta es la decisión de modelado más importante de la biblioteca:

> Si un valor cambia **qué transiciones son legales**, es un estado. Si son datos que
> acompañan, es contexto.

La fase actual de un semáforo es un estado: determina qué transiciones son legales.
El número de cambios realizados es contexto: ninguna transición depende de él. El
paso actual de un asistente es un estado; el correo electrónico introducido es
contexto.

Modelar demasiado como contexto produce banderas que las guardas deben desenredar.
Modelar demasiado como estados produce una explosión de nodos casi idénticos. Use la
regla anterior.

## Actualizaciones internas

Una transición sin `target` actualiza el contexto sin salir del estado:

```ts
idle: {
  on: {
    INSERT: { target: '/credited', actions: 'credit' },
  },
},
credited: {
  on: {
    INSERT: { actions: 'credit' }, // stay in credited, add more money
  },
},
```

El segundo `INSERT` es una **transición interna**: ejecuta la acción y permanece en
`credited`. Esta distinción importa para los temporizadores y `always`, y se trata en
[Tiempo: `after` y `always`](/docs/time).

## Un estado no es un booleano

La tentación es mantener un booleano junto a la máquina:

```ts
// Don't do this.
const [isLoading, setIsLoading] = useState(false);
service.subscribe(state => setIsLoading(state.value === 'loading'));
```

Ahora hay dos fuentes de verdad, y pueden discrepar durante un renderizado. En su
lugar, seleccione el estado:

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: state => state.value });
const isLoading = value === 'loading';
```

El booleano derivado es aceptable: se calcula a partir de la máquina en cada
renderizado. La copia almacenada no lo es.

## A dónde ir después

- [Eventos y transiciones](/docs/transitions) — cómo se mueve el estado activo.
- [Jerarquía y estados anidados](/docs/hierarchy) — los nodos compuestos en
  profundidad.
- [Tags](/docs/tags) — los metadatos asociados a los estados.
- [Máquina de café](/docs/machines/coffee) — un estado compuesto con un recorrido
  ordenado.
