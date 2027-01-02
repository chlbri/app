---
title: '_while'
summary:
  'Repite una acción mientras un predicado se cumple, comprobando antes de cada
  pasada.'
group: action-helpers
order: 5
tags:
  - acciones
  - bucles
---

## Qué hace

`_while(predicate, action)` repite una única acción mientras el predicado devuelve
`true`. El predicado se evalúa **antes** de cada iteración, así que puede que la
acción nunca llegue a ejecutarse.

```ts
machine.provideOptions(({ _while, assign }) => ({
  actions: {
    drainQueue: _while(
      ({ context }) => context.queue.length > 0,
      assign('queue', ({ context }) => context.queue.slice(1)),
    ),
  },
}));
```

La acción puede ser un [`batch`](/docs/batch), de modo que se puede repetir todo un
bloque.

El guion bajo existe porque `while` es una palabra reservada en JavaScript.

## El predicado

El predicado es una función del estado extendido, o un mapa indexado por tipo de
evento con un fallback opcional:

```ts
machine.provideOptions(({ _while }) => ({
  actions: {
    pollUntilDone: _while(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Cada iteración ve el contexto resultante de la anterior, así que una acción que
reduce la cola acaba haciendo que el predicado sea falso.

- Pasar `undefined` como acción no hace nada.
- Los predicados son síncronos; el trabajo asíncrono pertenece a los actores promesa.
- El runtime no impone un límite de iteraciones: asegúrate de que la acción lleve el
  predicado hacia `false`.

## Siguientes pasos

- [_doWhile](/docs/do-while) — ejecutar al menos una vez.
- [_for](/docs/for) — repetir un número fijo o calculado de veces.
- [batch](/docs/batch) — componer el bloque repetido.
