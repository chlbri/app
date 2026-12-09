---
title: 'isDefined'
summary:
  'Comprueba que una ruta del contexto, del contexto privado o del evento no es
  undefined ni null.'
group: guard-helpers
order: 3
tags:
  - guardas
  - helper
---

## Qué hace

`isDefined(path)` construye una guarda que devuelve `true` cuando el valor en `path`
no es `undefined` ni `null`.

```ts
machine.provideOptions(({ isDefined }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    hasSelection: isDefined('context.selected'),
  },
}));
```

`isDefined` proviene del callback de opciones, como cualquier otra implementación.

## Las rutas son absolutas

Las rutas de los helpers de guarda incluyen su rama: `context.count`,
`pContext.token`, `events`, `events.type` o `events.payload`.

## Qué cuenta como definido

Un valor está definido cuando no es `undefined` ni `null`. La cadena vacía, `0`,
`false` y un array vacío están todos **definidos**.

```ts
// true: '' is defined
isDefined('context.name');

// false: the key is missing
isDefined('context.missing');
```

`isDefined` se implementa como `isNotValue(path, undefined, null)`.

## Siguientes pasos

- [isNotDefined](/docs/is-not-defined) — la negación.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — comparar con valores
  específicos.
- [guardBatch](/docs/guard-batch) — combinar varios helpers de guarda.
