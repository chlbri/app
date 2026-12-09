---
title: 'Jerarquía y estados anidados'
summary:
  'Estados compuestos, transiciones heredadas, rutas completas, orden de entrada y
  salida y la diferencia entre las rutas de configuración y las consultas de
  jerarquía.'
group: concepts
order: 7
tags:
  - hierarchy
  - compound-states
---

## Por qué anidar

Algunos comportamientos solo existen mientras se cumple una condición más amplia. Un
personaje solo puede quedarse inmóvil, moverse, saltar o atacar **mientras está
vivo**. Una máquina de café solo puede moler, extraer o verter **mientras prepara
café**.

El anidamiento lo expresa directamente:

```ts
{
  initial: 'alive',
  states: {
    alive: {
      initial: 'idle',
      on: { HIT: /* inherited by every child */ },
      states: {
        idle: { on: { MOVE: '/alive/moving' } },
        moving: { on: { RETURN: '/alive/idle' } },
        jumping: {},
        attacking: {},
      },
    },
    dead: { on: { REVIVE: '/alive/idle' } },
  },
}
```

`alive` es un **estado compuesto**. Su hijo activo es siempre exactamente uno de
`idle`, `moving`, `jumping` o `attacking`. La ruta activa de la máquina es `alive`
más ese hijo. Entrar en `alive` entra automáticamente en su hijo `initial`.

## Transiciones heredadas

Una transición declarada en un padre está disponible para sus hijos:

```ts
alive: {
  on: {
    HIT: [
      { guards: 'lethal', target: '/dead', actions: 'kill' },
      { target: '/alive/idle', actions: 'wound' },
    ],
  },
  states: { /* … */ },
}
```

Como `HIT` está declarado en `alive`, funciona desde `idle`, `moving`, `jumping` y
`attacking`. Un golpe letal apunta a `/dead`, lo que hace salir de todo el subárbol
`alive`. Este es el [personaje de juego](/docs/machines/character) en una frase:
**estar vivo es un estado padre**.

Un hijo puede sobrescribir la transición heredada declarando el mismo evento. La
declaración del hijo prevalece mientras el hijo está activo.

## Rutas completas

Los destinos dentro de una máquina compuesta usan rutas absolutas:

```ts
target: '/alive/attacking';
target: '/brewing/extracting';
```

No existe un «padre actual» implícito para un destino. Las rutas absolutas hacen que
el destino no sea ambiguo incluso cuando el mismo nombre de hijo existe bajo padres
diferentes.

## Cascada de entrada y salida

Entrar en un estado compuesto entra primero en el padre y luego en su hijo `initial`,
de forma recursiva hasta alcanzar una hoja. Salir de un estado compuesto sale primero
de los descendientes activos y luego del padre.

Los temporizadores y las actividades siguen el mismo ciclo de vida. Si
`brewing/extracting` declara un `after`, salir de `brewing` lo cancela, incluso si la
transición apunta a un estado fuera del padre. Por eso, cancelar una preparación en
mitad de la extracción no deja un temporizador fantasma.

## Acciones a nivel de padre

Un padre puede reaccionar a un evento saliendo de todo el subárbol:

```ts
brewing: {
  initial: 'grinding',
  on: {
    CANCEL: { target: '/ready', actions: ['discard', 'shakeCup'] },
  },
  states: {
    grinding: { after: { GRIND: '/brewing/extracting' } },
    extracting: { after: { EXTRACT: '/brewing/pouring' } },
    pouring: { after: { POUR: { target: '/ready', actions: 'finish' } } },
  },
}
```

`CANCEL` no se repite en cada hijo. Es una propiedad de la preparación. La
[máquina de café](/docs/machines/coffee) lo usa para convertir la cancelación en una
sola salida declarada en lugar de tres duplicadas.

## Dos notaciones, dos cometidos

| Notación       | Ejemplo                 | Se usa para                                         |
| -------------- | ----------------------- | --------------------------------------------------- |
| Ruta con barra | `'/brewing/extracting'` | El `target` de una transición en la configuración   |
| Ruta con punto | `'brewing.extracting'`  | Las consultas de jerarquía en componentes y pruebas |

La ruta con barra nombra un nodo de destino. La ruta con punto pregunta si la
configuración activa está dentro de un nodo.

```tsx
const hooks = useService(service);
const brewing = hooks.isInside('brewing.extracting');
```

`service.value` expone la configuración activa; `isInside` es la consulta ergonómica
para un componente que solo necesita una respuesta sí/no.

## Jerarquía y contexto

Todos los estados anidados comparten el contexto de la máquina. El anidamiento no
crea un nuevo ámbito de contexto. Si un hijo necesita datos, los lee del mismo
contexto tipado; si necesita datos privados para un actor, ese es el canal separado
`pContext`.

Este contexto compartido es una ventaja: una acción de entrada del padre puede
preparar datos que todos los hijos usan, y una transición del padre puede leer esos
mismos datos en una guarda.

## Cuándo anidar

Anide cuando los hijos comparten una precondición o una transición:

- todos los hijos de `alive` comparten `HIT`;
- todos los hijos de `brewing` comparten `CANCEL` y `POWER`;
- todos los hijos de `transport` comparten el volumen.

No anide solo para agrupar nombres. Si los hijos no tienen comportamiento compartido,
los estados hermanos son más simples y producen valores más planos.

## A dónde ir a continuación

- [Estados](/docs/states) — la forma del nodo.
- [Etiquetas](/docs/tags) — las etiquetas que siguen la ruta activa.
- [Máquina de café](/docs/machines/coffee) — un recorrido de preparación compuesto.
- [Personaje de juego](/docs/machines/character) — un `HIT` heredado y una salida
  letal.
