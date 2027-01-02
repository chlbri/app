---
title: '_doWhile'
summary:
  'Repite una acción al menos una vez, comprobando el predicado después de cada
  pasada.'
group: action-helpers
order: 6
tags:
  - acciones
  - bucles
---

## Qué hace

`_doWhile(predicate, action)` funciona como [`_while`](/docs/while), salvo que el
predicado se evalúa **después** de cada iteración. La acción siempre se ejecuta al
menos una vez.

```ts
machine.provideOptions(({ _doWhile, assign }) => ({
  actions: {
    retryAtLeastOnce: _doWhile(
      ({ context }) => context.attempts < context.maxAttempts,
      assign('attempts', ({ context }) => context.attempts + 1),
    ),
  },
}));
```

Esta es la forma para «intentar una vez y seguir intentando mientras quede
presupuesto».

## El predicado

El predicado es una función del estado extendido, o un mapa de eventos con un
respaldo opcional:

```ts
machine.provideOptions(({ _doWhile }) => ({
  actions: {
    keepPolling: _doWhile(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Cada iteración ve el contexto producido por la anterior.

- Pasar `undefined` como acción no produce ningún efecto.
- Los predicados son síncronos; el trabajo asíncrono pertenece a los actores promesa.
- El runtime no impone un límite de iteraciones: asegúrese de que la acción lleve el
  predicado hacia `false`.

## Siguientes pasos

- [_while](/docs/while) — comprobar el predicado antes de cada pasada.
- [_for](/docs/for) — repetir un número fijo o calculado de veces.
- [batch](/docs/batch) — componer el bloque repetido.
