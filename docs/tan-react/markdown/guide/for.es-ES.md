---
title: '_for'
summary: 'Repite una acción un número fijo o calculado de veces.'
group: action-helpers
order: 4
tags:
  - acciones
  - bucles
---

## Qué hace

`_for(count, action)` repite una sola acción. La acción puede ser a su vez un
[`batch`](/docs/batch), que es como se repite un bloque completo.

```ts
machine.provideOptions(({ _for, assign }) => ({
  actions: {
    incrementThrice: _for(
      3,
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

Cada iteración ve el contexto producido por la anterior, así que el ejemplo termina
con `count + 3`.

El guion bajo está ahí porque `for` es una palabra reservada en JavaScript.

## El número de iteraciones

El número se resuelve una sola vez, antes de la primera iteración. Puede ser:

```ts
// A number
_for(3, action);

// A function of the extended state
_for(({ context }) => context.retries, action);

// An event map with an optional fallback
_for({ LOGIN: () => 2, else: () => 1 }, action);
```

- Un número no finito, cero o negativo no produce ningún efecto.
- Un número fraccionario se trunca.
- Pasar `undefined` como acción no produce ningún efecto.
- Las funciones de recuento son síncronas; el trabajo asíncrono pertenece a los
  actores promesa.

## Un bloque completo

```ts
machine.provideOptions(({ _for, batch, erase }) => ({
  actions: { clearTwice: _for(2, batch(erase('name'), erase('email'))) },
}));
```

## Siguientes pasos

- [_while](/docs/while) — repetir mientras se cumpla un predicado.
- [_doWhile](/docs/do-while) — repetir al menos una vez.
- [batch](/docs/batch) — componer el bloque repetido.
